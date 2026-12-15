import {useNavigate} from 'react-router-dom';
import Footer from "./footer.tsx"

export default function Sidebar() {
    const navigate = useNavigate();

    return (
        <aside className="sidebar" style={styleSheet.sidebar}>
                <div className="buttons" style={styleSheet.buttons}>
                    <button className="sidebar-button" style={styleSheet.button} onClick={() => navigate("/dashboard")}>Dashboard</button>
                    <button className="sidebar-button" style={styleSheet.button} onClick={() => navigate("/registers")}>Registers</button>
                    <button className="sidebar-button" style={styleSheet.button} onClick={() => navigate("/create-type")}>Type</button>
                    <button className="sidebar-button" style={styleSheet.button} onClick={() => navigate("/import-export")}>Import/Export</button>
                    {
                        localStorage.getItem("userRole") === "admin" && (
                            <button className="sidebar-button" style={styleSheet.button} onClick={() => navigate("/logs")}>Logs</button>
                        )
                    }
                </div>

                <div className="logout-button" style={styleSheet.logoutButton}>
                    <button className="sidebar-button" style={styleSheet.button} onClick={() => navigate("/login")}>Logout</button>
                    <Footer/>
                </div>
        </aside>
    )
}

const styleSheet: { sidebar: React.CSSProperties; buttons: React.CSSProperties; button: React.CSSProperties, logoutButton: React.CSSProperties } = {
    sidebar: {
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: '#1C1CCB',
        padding: '20px',
    },
    buttons: {
        display: 'flex',
        flexDirection: "column",
        gap: '10px',
    },
    button: {
        display: 'block',
        width: '100%',
        padding: '10px',
        border: 'none',
        backgroundColor: '#1C1CCB',
        cursor: 'pointer',
    },
    logoutButton:{
        marginTop: '75%',
        marginBottom: "20px",
        bottom: '20px',
        width: '100%',
    }

}