import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

const Dashboard = () => {
    const { user } = useAuth();

    const stats = [
        { label: 'Role', value: user?.role?.toUpperCase(), icon: '🎭' },
        { label: 'Account', value: 'Active', icon: '✅' },
        { label: 'API Version', value: 'v1.0', icon: '🔌' },
        { label: 'Auth', value: 'JWT', icon: '🔐' },
    ];

    return (
        <>
            <Navbar />
            <div className="page-container">
                <div className="dashboard-hero">
                    <h1>Welcome back, <span className="highlight">{user?.name}</span> 👋</h1>
                    <p className="subtitle">
                        You are logged in as <strong>{user?.email}</strong> with role{' '}
                        <span className={`role-badge ${user?.role}`}>{user?.role}</span>
                    </p>
                </div>

                <div className="stats-grid">
                    {stats.map((s) => (
                        <div key={s.label} className="stat-card">
                            <span className="stat-icon">{s.icon}</span>
                            <div>
                                <p className="stat-label">{s.label}</p>
                                <p className="stat-value">{s.value}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="dashboard-actions">
                    <h2>Quick Actions</h2>
                    <div className="action-cards">
                        <Link to="/products" className="action-card">
                            <span>📦</span>
                            <h3>Browse Products</h3>
                            <p>View all trading products</p>
                        </Link>
                        {user?.role === 'admin' && (
                            <Link to="/products" className="action-card admin">
                                <span>⚙️</span>
                                <h3>Manage Products</h3>
                                <p>Create, edit, delete products</p>
                            </Link>
                        )}
                        <a href="http://localhost:5000/api-docs" target="_blank" rel="noreferrer" className="action-card docs">
                            <span>📚</span>
                            <h3>API Docs</h3>
                            <p>View Swagger documentation</p>
                        </a>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Dashboard;
