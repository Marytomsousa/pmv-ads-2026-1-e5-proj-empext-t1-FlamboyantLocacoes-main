import logging

logger = logging.getLogger("flamboyant.email")


class EmailService:
    async def send_confirmacao_reserva(self, email: str, reserva_id: str) -> None:
        logger.info("[EMAIL] Confirmação de reserva %s → %s", reserva_id, email)

    async def send_cancelamento_reserva(self, email: str, reserva_id: str) -> None:
        logger.info("[EMAIL] Cancelamento de reserva %s → %s", reserva_id, email)

    async def send_recuperacao_senha(self, email: str, token: str) -> None:
        logger.info("[EMAIL] Link de recuperação enviado para %s", email)
