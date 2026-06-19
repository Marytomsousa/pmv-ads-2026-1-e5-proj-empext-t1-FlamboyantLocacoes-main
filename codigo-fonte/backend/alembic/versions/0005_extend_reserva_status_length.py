"""extend reserva status length to 30

Revision ID: 0005
Revises: 0004
Create Date: 2026-04-21
"""
import sqlalchemy as sa
from alembic import op

revision = "0005"
down_revision = "0004"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.alter_column(
        "reservas",
        "status",
        type_=sa.String(30),
        existing_nullable=False,
        existing_server_default=None,
    )


def downgrade() -> None:
    op.alter_column(
        "reservas",
        "status",
        type_=sa.String(20),
        existing_nullable=False,
        existing_server_default=None,
    )
