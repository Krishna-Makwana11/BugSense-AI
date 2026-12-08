from typing import Literal

from pydantic import BaseModel, Field


class AnalyzeRequest(BaseModel):
    language: Literal["Python", "JavaScript", "Java"]
    code: str = Field(min_length=1, max_length=20000)
    error_message: str = Field(default="", max_length=5000)