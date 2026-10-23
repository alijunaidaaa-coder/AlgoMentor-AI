from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints, field_validator

Action = Literal["explain", "debug", "improve"]
Code = Annotated[str, StringConstraints(strict=True, min_length=1, max_length=20_000)]
Question = Annotated[str, StringConstraints(strict=True, max_length=2_000)]
Note = Annotated[str, StringConstraints(strict=True, strip_whitespace=True, min_length=1, max_length=1_000)]


class AnalyzeRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", hide_input_in_errors=True)
    code: Code
    question: Question | None = None
    action: Action

    @field_validator("code")
    @classmethod
    def code_not_blank(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("Code must not be blank.")
        return value


class AnalysisContent(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True, hide_input_in_errors=True)
    explanation: Annotated[str, StringConstraints(min_length=1, max_length=6_000)]
    suspected_issues: list[Note] = Field(max_length=10)
    suggested_improvements: list[Note] = Field(max_length=10)
    complexity_notes: Annotated[str, StringConstraints(min_length=1, max_length=2_000)] | None

    @field_validator("explanation", "complexity_notes")
    @classmethod
    def nonblank(cls, value: str | None) -> str | None:
        if value is not None and not value.strip():
            raise ValueError("Text must not be blank.")
        return value


class AnalyzeResponse(AnalysisContent):
    action: Action
    mode: Literal["demo", "nebius", "gemini"]
    is_demo: bool
    notice: str
