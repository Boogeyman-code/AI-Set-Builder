import {
    Home,
    Settings,
    Music2,
    Library,
    User,
    CreditCard,
    LogOut,
    Headphones
} from "lucide-react";

import { NavLink, useNavigate } from "react-router-dom";

import { logout } from "../../utils/auth";

export default function Sidebar() {

    const navigate = useNavigate();

    const handleLogout = () => {

        logout();

        navigate("/");

    };

    const menu = [

        {
            title: "Dashboard",
            icon: <Home size={20} />,
            path: "/dashboard"
        },

        {
            title: "Create AI Set",
            icon: <Music2 size={20} />,
            path: "/create-set"
        },

        {
            title: "My Library",
            icon: <Library size={20} />,
            path: "/library"
        },

        {
            title: "Profile",
            icon: <User size={20} />,
            path: "/profile"
        },

        {
            title: "Subscription",
            icon: <CreditCard size={20} />,
            path: "/subscription"
        },

        {
            title: "Settings",
            icon: <Settings size={20} />,
            path: "/settings"
        }

    ];

    return (

        <div
            style={{
                width: "260px",
                height: "100vh",
                background: "#111827",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                borderRight: "1px solid #1E293B",
                position: "fixed",
                left: 0,
                top: 0
            }}
        >

            {/* Logo */}

            <div>

                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                        padding: "25px",
                        fontSize: "24px",
                        fontWeight: "bold",
                        color: "#fff"
                    }}
                >

                    <Headphones color="#8B5CF6" />

                    AI DJ Set Builder

                </div>

                {/* Menu */}

                {

                    menu.map((item) => (

                        <NavLink

                            key={item.title}

                            to={item.path}

                            style={({ isActive }) => ({

                                display: "flex",

                                alignItems: "center",

                                gap: "15px",

                                padding: "15px 25px",

                                margin: "8px 12px",

                                borderRadius: "14px",

                                textDecoration: "none",

                                color: "#fff",

                                background: isActive

                                    ? "#7C3AED"

                                    : "transparent",

                                transition: "0.3s"

                            })}

                        >

                            {item.icon}

                            {item.title}

                        </NavLink>

                    ))

                }

            </div>

            {/* Bottom Section */}

            <div style={{ padding: "20px" }}>

                <div

                    onClick={handleLogout}

                    style={{

                        display: "flex",

                        alignItems: "center",

                        gap: "12px",

                        color: "#EF4444",

                        cursor: "pointer"

                    }}

                >

                    <LogOut size={18} />

                    Logout

                </div>

            </div>

        </div>

    );

}