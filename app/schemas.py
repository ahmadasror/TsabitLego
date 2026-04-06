import re
from typing import Optional, Any
from uuid import UUID

from pydantic import BaseModel, Field, field_validator


class UserCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=12)
    avatar: int = Field(default=0, ge=0, le=7)
    pin: Optional[str] = Field(default=None, pattern=r"^\d{4}$")
    grade: int = Field(default=2, ge=2, le=5)

    @field_validator("name")
    @classmethod
    def validate_name(cls, v: str) -> str:
        v = v.strip()
        if len(v) < 2:
            raise ValueError("Name too short")
        # Must have at least one vowel
        if not re.search(r'[aeiouAEIOU]', v):
            raise ValueError("Please enter a real name")
        # No excessive repeated chars
        if re.search(r'(.)\1{3,}', v):
            raise ValueError("Please enter a real name")
        # Check consonant clusters (keyboard mashing)
        cleaned = re.sub(r'[^a-zA-Z]', '', v).lower()
        if cleaned and re.search(r'[^aeiou]{4,}', cleaned):
            raise ValueError("Please enter a real name")
        return v


class UserLogin(BaseModel):
    name: str
    pin: Optional[str] = None


class UserOut(BaseModel):
    id: UUID
    name: str
    avatar: int
    has_pin: bool
    grade: int = 2

    model_config = {"from_attributes": True}


class UserDelete(BaseModel):
    pin: Optional[str] = None


class StateOut(BaseModel):
    user_id: UUID
    state_json: Any

    model_config = {"from_attributes": True}


class StateSave(BaseModel):
    state_json: Any
