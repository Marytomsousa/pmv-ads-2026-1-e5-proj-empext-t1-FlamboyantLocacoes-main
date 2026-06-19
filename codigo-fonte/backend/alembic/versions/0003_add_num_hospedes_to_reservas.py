"""add num_hospedes to reservas

Revision ID: 0003
Revises: 0002
Create Date: 2026-04-17
"""
import sqlalchemy as sa
from alembic import op

revision = "0003"
down_revision = "0002"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute("ALTER TABLE reservas ADD COLUMN IF NOT EXISTS num_hospedes INTEGER")


def downgrade() -> None:
    op.execute("ALTER TABLE reservas DROP COLUMN IF EXISTS num_hospedes")
