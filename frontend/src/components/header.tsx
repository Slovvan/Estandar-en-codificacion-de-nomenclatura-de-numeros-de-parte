import { clamp } from "@mui/x-data-grid/internals";

export default function Header() {
    return (
        <header>
            <nav className="header" style={styleSheet.header}>
                <button className="logo" style={styleSheet.logo}>
                    Yaskawa
                </button>

                <input className="search-bar" style={styleSheet.searchBar} type="text" placeholder="Search..." />

                <div className="user" style={styleSheet.user}>
                    <button className="notification-button" style={styleSheet.notification}>
                        N
                    </button>
                    <button className="profile-button" style={styleSheet.profile}>
                        P
                    </button>
                </div>
            </nav>
        </header>
    )
}

const styleSheet: { header: React.CSSProperties; logo: React.CSSProperties; searchBar: React.CSSProperties; user: React.CSSProperties; profile: React.CSSProperties; notification: React.CSSProperties, } = {
    header: {
        height: '10%',
        alignItems: "center",
        justifyContent: "flex-start",
        backgroundColor: '#1C1CCB',
        flexDirection: 'row',
        display: 'flex'
    },
    logo: {
        display: 'block',
        width: '30%',
        marginLeft: '0%',
        padding: '10px',
        border: 'none',
        color: '#1C1CCB',
        fontSize: '60px',
        fontWeight: 'bold',
        fontFamily: 'Arial, sans-serif',
        backgroundColor: '#ffffff',
        cursor: 'pointer',
    },
    searchBar: {
        width: '40%',
        marginLeft: '5%',
        padding: '10px',
        border: 'none',
        borderRadius: '25px',
        backgroundColor: '#ffffff',
        color: '#1C1CCB',
        fontSize: '16px',
    },

    user: {
        width: "20%",
        display: 'flex',
        justifyContent: 'flex-end',
        marginRight: "5%"
    },

    profile: {
        padding: '10px',
        border: 'none',
        borderRadius: '50px',
        backgroundColor: '#ffffff',
        color: '#1C1CCB',
        fontSize: '16px',
    },
    notification: {
        padding: '10px',
        border: 'none',
        borderRadius: '50px',
        backgroundColor: '#ffffff',
        color: '#1C1CCB',
        fontSize: '16px',
    },
    /*    triangule: {
        flex: "0 0 clamp(12px, 2vw, 24px)",
        width: "100%",
        height: "300%",
        backgroundColor: "#ffffff",
        clipPath: "polygon(100% 20%, 100% 100%, 0% 100%, 20% 100%)",
        transform: "scaleX(-1)"
    } */

}