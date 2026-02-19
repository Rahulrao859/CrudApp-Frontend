import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <div className="navbar-brand">
                <span className="brand-icon">📈</span>
                <span className="brand-name">PrimeTrade</span>
            </div>
            <div className="navbar-links">
                <Link to="/dashboard" className="nav-link">Dashboard</Link>
                <Link to="/products" className="nav-link">Products</Link>
            </div>
            {user && (
                <div className="navbar-user">
                    <span className="user-name">{user.name}</span>
                    <span className={`role-badge ${user.role}`}>{user.role}</span>
                    <button className="btn-logout" onClick={handleLogout}>Logout</button>
                </div>
            )}
        </nav>
    );
};

export default Navbar;
