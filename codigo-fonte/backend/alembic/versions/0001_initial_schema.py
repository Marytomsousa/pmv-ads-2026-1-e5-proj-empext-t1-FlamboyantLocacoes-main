"""initial schema

Revision ID: 0001
Revises:
Create Date: 2026-04-17
"""
import sqlalchemy as sa
from alembic import op

revision = "0001"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "usuarios",
        sa.Column("id", sa.UUID(), nullable=False, default=sa.text("gen_random_uuid()")),
        sa.Column("nome", sa.String(150), nullable=False),
        sa.Column("email", sa.String(255), nullable=False),
        sa.Column("cpf", sa.String(11), nullable=False),
        sa.Column("telefone", sa.String(20), nullable=True),
        sa.Column("senha_hash", sa.String(255), nullable=False),
        sa.Column("perfil", sa.String(20), nullable=False, server_default="cliente"),
        sa.Column("ativo", sa.Boolean(), nullable=False, server_default="true"),
        sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.text("now()")),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.text("now()")),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("email"),
        sa.UniqueConstraint("cpf"),
    )
    op.create_index("ix_usuarios_email", "usuarios", ["email"])

    op.create_table(
        "chacaras",
        sa.Column("id", sa.UUID(), nullable=False, default=sa.text("gen_random_uuid()")),
        sa.Column("nome", sa.String(150), nullable=False),
        sa.Column("descricao", sa.Text(), nullable=True),
        sa.Column("capacidade", sa.Integer(), nullable=False),
        sa.Column("preco_diaria", sa.Numeric(10, 2), nullable=False),
        sa.Column("ativo", sa.Boolean(), nullable=False, server_default="true"),
        sa.Column("image_url", sa.String(500), nullable=True),
        sa.Column("owner_id", sa.UUID(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.text("now()")),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.text("now()")),
        sa.PrimaryKeyConstraint("id"),
        sa.ForeignKeyConstraint(["owner_id"], ["usuarios.id"], name="fk_chacaras_owner_id", ondelete="SET NULL"),
    )
    op.create_index("ix_chacaras_owner_id", "chacaras", ["owner_id"])

    op.create_table(
        "reservas",
        sa.Column("id", sa.UUID(), nullable=False, default=sa.text("gen_random_uuid()")),
        sa.Column("usuario_id", sa.UUID(), nullable=False),
        sa.Column("chacara_id", sa.UUID(), nullable=False),
        sa.Column("data_inicio", sa.Date(), nullable=False),
        sa.Column("data_fim", sa.Date(), nullable=False),
        sa.Column("status", sa.String(20), nullable=False, server_default="pendente"),
        sa.Column("valor_total", sa.Numeric(10, 2), nullable=False),
        sa.Column("num_hospedes", sa.Integer(), nullable=True),
        sa.Column("observacoes", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.text("now()")),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.text("now()")),
        sa.PrimaryKeyConstraint("id"),
        sa.ForeignKeyConstraint(["usuario_id"], ["usuarios.id"], name="fk_reservas_usuario_id"),
        sa.ForeignKeyConstraint(["chacara_id"], ["chacaras.id"], name="fk_reservas_chacara_id"),
    )
    op.create_index("ix_reservas_usuario_id", "reservas", ["usuario_id"])
    op.create_index("ix_reservas_chacara_id", "reservas", ["chacara_id"])

    op.create_table(
        "pagamentos",
        sa.Column("id", sa.UUID(), nullable=False, default=sa.text("gen_random_uuid()")),
        sa.Column("reserva_id", sa.UUID(), nullable=False),
        sa.Column("valor", sa.Numeric(10, 2), nullable=False),
        sa.Column("metodo", sa.String(50), nullable=True),
        sa.Column("status", sa.String(20), nullable=False, server_default="pendente"),
        sa.Column("referencia", sa.String(255), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.text("now()")),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.text("now()")),
        sa.PrimaryKeyConstraint("id"),
        sa.ForeignKeyConstraint(["reserva_id"], ["reservas.id"], name="fk_pagamentos_reserva_id"),
    )

    op.create_table(
        "avaliacoes",
        sa.Column("id", sa.UUID(), nullable=False, default=sa.text("gen_random_uuid()")),
        sa.Column("reserva_id", sa.UUID(), nullable=False),
        sa.Column("usuario_id", sa.UUID(), nullable=False),
        sa.Column("nota", sa.SmallInteger(), nullable=False),
        sa.Column("comentario", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.text("now()")),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.text("now()")),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("reserva_id"),
        sa.ForeignKeyConstraint(["reserva_id"], ["reservas.id"], name="fk_avaliacoes_reserva_id"),
        sa.ForeignKeyConstraint(["usuario_id"], ["usuarios.id"], name="fk_avaliacoes_usuario_id"),
    )


def downgrade() -> None:
    op.drop_table("avaliacoes")
    op.drop_table("pagamentos")
    op.drop_index("ix_reservas_chacara_id", table_name="reservas")
    op.drop_index("ix_reservas_usuario_id", table_name="reservas")
    op.drop_table("reservas")
    op.drop_index("ix_chacaras_owner_id", table_name="chacaras")
    op.drop_table("chacaras")
    op.drop_index("ix_usuarios_email", table_name="usuarios")
    op.drop_table("usuarios")
