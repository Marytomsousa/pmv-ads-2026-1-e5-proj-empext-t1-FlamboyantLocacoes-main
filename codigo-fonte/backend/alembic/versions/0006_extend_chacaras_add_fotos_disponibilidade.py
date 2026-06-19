"""extend chacaras: add new fields, fotos and disponibilidade tables

Revision ID: 0006
Revises: 0005
Create Date: 2026-05-05
"""
from alembic import op
import sqlalchemy as sa

revision = "0006"
down_revision = "0005"
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Novos campos na tabela chacaras
    op.add_column("chacaras", sa.Column("localizacao_destaque", sa.Text(), nullable=True))
    op.add_column("chacaras", sa.Column("quartos", sa.Integer(), nullable=False, server_default="0"))
    op.add_column("chacaras", sa.Column("banheiros", sa.Integer(), nullable=False, server_default="0"))
    op.add_column("chacaras", sa.Column("vagas", sa.Integer(), nullable=False, server_default="0"))
    op.add_column("chacaras", sa.Column("piscinas", sa.Integer(), nullable=False, server_default="0"))
    op.add_column("chacaras", sa.Column("churrasqueiras", sa.Integer(), nullable=False, server_default="0"))
    op.add_column("chacaras", sa.Column("comodidades", sa.Text(), nullable=True))
    op.add_column("chacaras", sa.Column("regras", sa.Text(), nullable=True))
    op.add_column("chacaras", sa.Column("preco_seg_qui", sa.Numeric(10, 2), nullable=True))
    op.add_column("chacaras", sa.Column("preco_sex_dom", sa.Numeric(10, 2), nullable=True))
    op.add_column("chacaras", sa.Column("preco_feriado", sa.Numeric(10, 2), nullable=True))
    op.add_column("chacaras", sa.Column("minimo_diarias", sa.Integer(), nullable=False, server_default="1"))
    op.add_column("chacaras", sa.Column("taxa_limpeza", sa.Numeric(10, 2), nullable=True))

    # Tabela de fotos
    op.create_table(
        "chacara_fotos",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("chacara_id", sa.Uuid(), nullable=False),
        sa.Column("url", sa.String(500), nullable=False),
        sa.Column("is_capa", sa.Boolean(), nullable=False, server_default="false"),
        sa.Column("ordem", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.ForeignKeyConstraint(["chacara_id"], ["chacaras.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_chacara_fotos_chacara_id", "chacara_fotos", ["chacara_id"])

    # Tabela de disponibilidade
    op.create_table(
        "chacara_disponibilidade",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("chacara_id", sa.Uuid(), nullable=False),
        sa.Column("data", sa.Date(), nullable=False),
        sa.Column("bloqueado", sa.Boolean(), nullable=False, server_default="true"),
        sa.ForeignKeyConstraint(["chacara_id"], ["chacaras.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_chacara_disponibilidade_chacara_id", "chacara_disponibilidade", ["chacara_id"])


def downgrade() -> None:
    op.drop_table("chacara_disponibilidade")
    op.drop_table("chacara_fotos")

    for col in [
        "localizacao_destaque", "quartos", "banheiros", "vagas", "piscinas",
        "churrasqueiras", "comodidades", "regras", "preco_seg_qui", "preco_sex_dom",
        "preco_feriado", "minimo_diarias", "taxa_limpeza",
    ]:
        op.drop_column("chacaras", col)
