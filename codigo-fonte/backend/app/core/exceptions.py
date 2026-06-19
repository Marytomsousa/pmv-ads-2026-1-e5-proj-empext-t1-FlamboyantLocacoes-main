from fastapi import HTTPException, status


class CredenciaisInvalidas(HTTPException):
    def __init__(self):
        super().__init__(status_code=status.HTTP_401_UNAUTHORIZED, detail="Credenciais inválidas")


class TokenInvalido(HTTPException):
    def __init__(self):
        super().__init__(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token inválido ou expirado")


class NaoAutorizado(HTTPException):
    def __init__(self):
        super().__init__(status_code=status.HTTP_403_FORBIDDEN, detail="Acesso não autorizado")


class NaoEncontrado(HTTPException):
    def __init__(self, recurso: str = "Recurso"):
        super().__init__(status_code=status.HTTP_404_NOT_FOUND, detail=f"{recurso} não encontrado")


class ConflitoReserva(HTTPException):
    def __init__(self):
        super().__init__(
            status_code=status.HTTP_409_CONFLICT,
            detail="Já existe uma reserva para esse período",
        )


class EmailJaCadastrado(HTTPException):
    def __init__(self):
        super().__init__(status_code=status.HTTP_409_CONFLICT, detail="E-mail já cadastrado")


class CPFJaCadastrado(HTTPException):
    def __init__(self):
        super().__init__(status_code=status.HTTP_409_CONFLICT, detail="CPF já cadastrado")
