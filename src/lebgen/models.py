"""Pydantic models for CV data validation and type safety."""

from datetime import date
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, HttpUrl


class SocialLink(BaseModel):
    """Social media or website link.

    Attributes:
        platform: The platform name (github, linkedin, etc.)
        url: The URL to the profile
    """

    platform: Literal["Github", "Gitlab", "Linkedin", "X", "Medium", "Website"]
    url: HttpUrl


class Contact(BaseModel):
    """Contact information.

    Attributes:
        email: Email address
        phone: Optional phone number
        location: Optional location (city, country)
        website: Optional personal website
        socials: List of social media links
    """

    email: str
    phone: str | None = None
    location: str | None = None
    website: HttpUrl | None = None
    socials: list[SocialLink] = Field(default_factory=list)


class Personal(BaseModel):
    """Personal information and professional summary.

    Attributes:
        full_name: Full name
        title: Optional professional title/headline
        summary: Optional professional summary
        contact: Contact information
    """

    full_name: str
    title: str | None = None
    summary: str | None = None
    contact: Contact


class ExperienceItem(BaseModel):
    """Work experience entry.

    Attributes:
        role: Job title/role
        company: Company name
        start: Start date
        end: Optional end date (None if current)
        current: Whether this is the current role
        location: Optional work location
        summary: Optional summary highlighting main project/work
        achievements: List of achievements/responsibilities
        tech: List of technologies used
        projects: List of related projects
    """

    role: str
    company: str
    start: date
    end: date | None = None
    current: bool = False
    location: str | None = None
    summary: str | None = None
    achievements: list[str] = Field(default_factory=list)
    tech: list[str] = Field(default_factory=list)
    projects: list["ProjectItem"] = Field(default_factory=list)


class EducationItem(BaseModel):
    """Education entry.

    Attributes:
        degree: Degree or certification name
        institution: Educational institution
        start: Optional start date
        end: Optional end date
        details: Optional additional details
    """

    degree: str
    institution: str
    start: date | None = None
    end: date | None = None
    details: str | None = None


class ProjectItem(BaseModel):
    """Project entry.

    Attributes:
        name: Project name
        description: Short description
        repo: Optional repository URL
        link: Optional project/demo link
    """

    name: str
    description: str
    repo: HttpUrl | None = None
    link: HttpUrl | None = None


class Skills(BaseModel):
    """Technical and soft skills.

    Attributes:
        languages: Programming languages
        frameworks: Frameworks and libraries
        databases: Database systems
        cloud: Cloud platforms and services
        tools: Development tools
        soft_skills: Soft skills
    """

    languages: list[str] = Field(default_factory=list)
    frameworks: list[str] = Field(default_factory=list)
    databases: list[str] = Field(default_factory=list)
    cloud: list[str] = Field(default_factory=list)
    tools: list[str] = Field(default_factory=list)
    soft_skills: list[str] = Field(default_factory=list)


class Experience(BaseModel):
    """Professional experience, education, projects, and skills.

    Attributes:
        experiences: Work experience entries
        education: Education entries
        skills: Skills categorization
    """

    experiences: list[ExperienceItem] = Field(default_factory=list)
    education: list[EducationItem] = Field(default_factory=list)
    skills: Skills = Field(default_factory=Skills)


class CvDocument(BaseModel):
    """Single-file CV: profile plus work history, education, and skills as top-level sections.

    Root keys:

    - ``personal``: name, title, summary, contact (see ``Personal``).
    - ``experiences``: list of work entries (see ``ExperienceItem``).
    - ``education``: list of education entries (see ``EducationItem``).
    - ``skills``: grouped skill lists (see ``Skills``).
    """

    model_config = ConfigDict(extra="forbid")

    personal: Personal
    experiences: list[ExperienceItem] = Field(default_factory=list)
    education: list[EducationItem] = Field(default_factory=list)
    skills: Skills = Field(default_factory=Skills)

    def to_experience(self) -> Experience:
        """Build the aggregate ``Experience`` model used by templates and PDF rendering."""
        return Experience(
            experiences=self.experiences,
            education=self.education,
            skills=self.skills,
        )
