import './index.css'
import Navitem from '../Navitem'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'


export default function Header(){
    const navigate = useNavigate()
    const { user, isAuthenticated, logout, loading } = useAuth()
    const location = useLocation()

    const displayName = user?.nome || user?.name || user?.full_name || 'Cliente'

    const handleLogout = async () => {
        await logout()
    }

    const items =[
        {
            url: "/",
            label: "HOME"
        },
        {
            url: "/chacaras",
            label: "CHÁCARAS"
        },
         {
            url: "/historia",
            label: "HISTÓRIA"
        },

         {
            url: "/atracoes",
            label: "ATRAÇÕES"
        },

    ]

    return (
        <header id='header-landingPage' > 
            <nav id='navbar-landingPage'>
                <div>
                  
                    <h1 id="logo">   Locações <br/> Flamboyant</h1>
                    
                </div>
                <ul id='nav-items'>
                    {items.map((item, index)=>(
                        <Navitem 
                            key={index}
                            url={item.url} 
                            label={item.label} 
                        />
                    ))}
                </ul>

                                {loading || !isAuthenticated ? (
                                        <button
                                            id="reservar-btn"
                                            onClick={() => navigate('/login', { state: { reservationReturnTo: location.pathname } })}
                                        >
                                            Area do Cliente
                                        </button>
                                ) : (
                    <div id="cliente-actions">
                        <button id="cliente-btn" onClick={() => navigate('/perfil')}>
                            {displayName}
                        </button>
                        <button id="logout-btn" onClick={handleLogout}>Sair</button>
                    </div>
                )}
            </nav>
        </header>
    )
}