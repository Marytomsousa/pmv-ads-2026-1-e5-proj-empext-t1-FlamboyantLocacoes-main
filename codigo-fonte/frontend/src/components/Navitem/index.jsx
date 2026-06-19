import { Link } from 'react-router-dom';
import './index.css'

export default function Navitem(props) {
    return(
        <li className="nav-item">
            <Link to={props.url} className="nav-link">
               {props.label}
            </Link>
        </li>
    );
}
