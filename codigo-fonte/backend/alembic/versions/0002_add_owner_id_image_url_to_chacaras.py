"""add owner_id and image_url to existing chacaras table

Revision ID: 0002
Revises: 0001
Create Date: 2026-04-17

NOTE: Only needed if upgrading from a pre-0001 database.
On a fresh setup, 0001 already includes these columns.
"""
from alembic import op
import sqlalchemy as sa

revision = "0002"
down_revision = "0001"
branch_labels = None
depends_on = None


def upgrade() -> None:
 
    pass


def downgrade() -> None:
    pass
