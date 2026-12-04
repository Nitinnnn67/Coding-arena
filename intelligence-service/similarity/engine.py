import hashlib
import re
from difflib import SequenceMatcher
from typing import Any

from pydantic import BaseModel, Field

try:
    from tree_sitter import Language, Parser
    import tree_sitter_c
    import tree_sitter_cpp
    import tree_sitter_java
    import tree_sitter_python

    TREE_SITTER_PARSERS: dict[str, Parser] = {}
    for lang_key, mod in [
        ("PYTHON", tree_sitter_python),
        ("JAVA", tree_sitter_java),
        ("C", tree_sitter_c),
        ("CPP", tree_sitter_cpp),
    ]:
        TREE_SITTER_PARSERS[lang_key] = Parser(Language(mod.language()))
    TREE_SITTER_AVAILABLE = True
except Exception:
    TREE_SITTER_PARSERS = {}
    TREE_SITTER_AVAILABLE = False


IDENTIFIER_NODE_TYPES = {
    "identifier",
    "type_identifier",
    "field_identifier",
    "property_identifier",
}
NUMBER_NODE_TYPES = {"integer", "float", "number_literal", "decimal_integer_literal"}
STRING_NODE_TYPES = {"string", "string_literal", "char_literal"}
COMMENT_NODE_TYPES = {"comment", "line_comment", "block_comment"}


class SubmissionCodeItem(BaseModel):
    submission_id: str
    user_id: str
    code: str


class SimilarityScanRequest(BaseModel):
    language: str
    starter_code: str = ""
    threshold: float = Field(default=60.0, ge=0.0, le=100.0)
    submissions: list[SubmissionCodeItem]


class ComparePairRequest(BaseModel):
    language: str
    code_a: str
    code_b: str
    starter_code: str = ""


class SimilarityPairResult(BaseModel):
    submission_a_id: str
    submission_b_id: str
    token_score: float
    ast_score: float
    combined_score: float
    parser_used: str


class SimilarityScanResponse(BaseModel):
    parser_used: str
    pairs_checked: int
    flagged_pairs: list[SimilarityPairResult]


def _hash_ngram(gram: tuple[str, ...]) -> int:
    joined = "|".join(gram).encode("utf-8")
    return int(hashlib.blake2b(joined, digest_size=8).hexdigest(), 16)


def _winnow(tokens: list[str], k: int = 5, window: int = 4) -> set[int]:
    if not tokens:
        return set()
    if len(tokens) < k:
        return {_hash_ngram(tuple(tokens))}

    hashes = [_hash_ngram(tuple(tokens[i : i + k])) for i in range(len(tokens) - k + 1)]
    if len(hashes) <= window:
        return {min(hashes)}

    fingerprints: set[int] = set()
    for i in range(len(hashes) - window + 1):
        win = hashes[i : i + window]
        fingerprints.add(min(win))
    return fingerprints


def _strip_comments_regex(code: str, language: str) -> str:
    if language == "PYTHON":
        code = re.sub(r"#.*", "", code)
    else:
        code = re.sub(r"/\*[\s\S]*?\*/", "", code)
        code = re.sub(r"//.*", "", code)
    return code


def _regex_tokenize(code: str, language: str) -> list[str]:
    cleaned = _strip_comments_regex(code, language)
    raw_tokens = re.findall(r"[A-Za-z_]\w*|\d+(?:\.\d+)?|\"[^\"]*\"|'[^']*'|[^\s]", cleaned)
    keywords = {
        "def", "return", "if", "else", "elif", "for", "while", "in", "break", "continue",
        "class", "import", "from", "int", "long", "float", "double", "char", "void",
        "public", "private", "static", "new", "using", "namespace", "include", "true", "false",
    }
    normalized: list[str] = []
    for tok in raw_tokens:
        if tok in keywords:
            normalized.append(tok)
        elif re.fullmatch(r"\d+(?:\.\d+)?", tok):
            normalized.append("NUM")
        elif tok.startswith('"') or tok.startswith("'"):
            normalized.append("STR")
        elif re.fullmatch(r"[A-Za-z_]\w*", tok):
            normalized.append("ID")
        else:
            normalized.append(tok)
    return normalized


def _extract_tree_sitter_features(code: str, language: str) -> tuple[list[str], list[str], str]:
    parser = TREE_SITTER_PARSERS.get(language.upper())
    if not parser:
        tokens = _regex_tokenize(code, language)
        return tokens, tokens, "regex-fallback"

    source_bytes = code.encode("utf-8", errors="ignore")
    tree = parser.parse(source_bytes)
    norm_tokens: list[str] = []
    ast_nodes: list[str] = []

    def walk(node: Any) -> None:
        if node.type in COMMENT_NODE_TYPES:
            return
        if node.is_named:
            ast_nodes.append(node.type)
        if node.child_count == 0:
            if node.type in IDENTIFIER_NODE_TYPES:
                norm_tokens.append("ID")
            elif node.type in NUMBER_NODE_TYPES:
                norm_tokens.append("NUM")
            elif node.type in STRING_NODE_TYPES:
                norm_tokens.append("STR")
            else:
                text = source_bytes[node.start_byte : node.end_byte].decode("utf-8", errors="ignore").strip()
                if text:
                    norm_tokens.append(text)
            return
        for child in node.children:
            walk(child)

    walk(tree.root_node)
    return norm_tokens, ast_nodes, "tree-sitter"


def _jaccard(set_a: set[int], set_b: set[int]) -> float:
    if not set_a and not set_b:
        return 0.0
    union = set_a | set_b
    if not union:
        return 0.0
    return (len(set_a & set_b) / len(union)) * 100.0


def _ast_ngram_hashes(ast_nodes: list[str], n: int = 4) -> set[int]:
    if not ast_nodes:
        return set()
    if len(ast_nodes) < n:
        return {_hash_ngram(tuple(ast_nodes))}
    return {_hash_ngram(tuple(ast_nodes[i : i + n])) for i in range(len(ast_nodes) - n + 1)}


def _build_fingerprints(code: str, language: str, starter_code: str) -> tuple[set[int], set[int], str]:
    tokens, ast_nodes, parser_used = _extract_tree_sitter_features(code, language)
    tok_fp = _winnow(tokens, k=5, window=4)
    ast_fp = _ast_ngram_hashes(ast_nodes, n=4)

    if starter_code.strip():
        s_tokens, s_ast, _ = _extract_tree_sitter_features(starter_code, language)
        s_tok_fp = _winnow(s_tokens, k=5, window=4)
        s_ast_fp = _ast_ngram_hashes(s_ast, n=4)
        tok_fp = tok_fp - s_tok_fp or tok_fp
        ast_fp = ast_fp - s_ast_fp or ast_fp

    return tok_fp, ast_fp, parser_used


def compare_code_pair(req: ComparePairRequest) -> SimilarityPairResult:
    tok_a, ast_a, parser_used = _build_fingerprints(req.code_a, req.language, req.starter_code)
    tok_b, ast_b, _ = _build_fingerprints(req.code_b, req.language, req.starter_code)

    token_score = round(_jaccard(tok_a, tok_b), 2)
    ast_score = round(_jaccard(ast_a, ast_b), 2)

    # Sequence ratio fallback guard for very short snippets
    if len(req.code_a.strip()) < 40 and len(req.code_b.strip()) < 40:
        seq_score = round(SequenceMatcher(None, req.code_a.strip(), req.code_b.strip()).ratio() * 100, 2)
        token_score = max(token_score, seq_score)

    combined_score = round(0.45 * token_score + 0.55 * ast_score, 2)
    return SimilarityPairResult(
        submission_a_id="a",
        submission_b_id="b",
        token_score=token_score,
        ast_score=ast_score,
        combined_score=combined_score,
        parser_used=parser_used,
    )


def scan_submission_batch(req: SimilarityScanRequest) -> SimilarityScanResponse:
    items = req.submissions
    prepared: list[tuple[SubmissionCodeItem, set[int], set[int]]] = []
    parser_used = "tree-sitter" if TREE_SITTER_AVAILABLE else "regex-fallback"

    for item in items:
        tok_fp, ast_fp, used = _build_fingerprints(item.code, req.language, req.starter_code)
        parser_used = used
        prepared.append((item, tok_fp, ast_fp))

    flagged: list[SimilarityPairResult] = []
    pairs_checked = 0

    for i in range(len(prepared)):
        sub_a, tok_a, ast_a = prepared[i]
        for j in range(i + 1, len(prepared)):
            sub_b, tok_b, ast_b = prepared[j]
            if sub_a.user_id == sub_b.user_id:
                continue
            pairs_checked += 1
            token_score = round(_jaccard(tok_a, tok_b), 2)
            ast_score = round(_jaccard(ast_a, ast_b), 2)
            combined_score = round(0.45 * token_score + 0.55 * ast_score, 2)
            if combined_score >= req.threshold:
                flagged.append(
                    SimilarityPairResult(
                        submission_a_id=sub_a.submission_id,
                        submission_b_id=sub_b.submission_id,
                        token_score=token_score,
                        ast_score=ast_score,
                        combined_score=combined_score,
                        parser_used=parser_used,
                    )
                )

    flagged.sort(key=lambda x: x.combined_score, reverse=True)
    return SimilarityScanResponse(
        parser_used=parser_used,
        pairs_checked=pairs_checked,
        flagged_pairs=flagged,
    )
