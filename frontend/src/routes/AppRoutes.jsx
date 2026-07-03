import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "../pages/Login";
import Register from "../pages/Register";
import Dashboard from "../pages/Dashboard";
import CreateSet from "../pages/CreateSet";
import MyLibrary from "../pages/MyLibrary";
import Profile from "../pages/Profile";
import Subscription from "../pages/subscription";
import Settings from "../pages/Settings";

import ProtectedRoute from "../components/routes/ProtectedRoute";

export default function AppRoutes() {

    return (
        <BrowserRouter>
            <Routes>

                <Route path="/" element={<Login />} />

                <Route path="/register" element={<Register />} />

                <Route path="/dashboard" element={
                    <ProtectedRoute><Dashboard /></ProtectedRoute>
                } />

                <Route path="/create-set" element={
                    <ProtectedRoute><CreateSet /></ProtectedRoute>
                } />

                <Route path="/library" element={
                    <ProtectedRoute><MyLibrary /></ProtectedRoute>
                } />

                <Route path="/profile" element={
                    <ProtectedRoute><Profile /></ProtectedRoute>
                } />

                <Route path="/pricing" element={
                    <ProtectedRoute><Subscription/></ProtectedRoute>
                } />
                <Route path="/subscription" element={
                    <ProtectedRoute><Subscription/></ProtectedRoute>
                } />
                <Route path="/settings" element={
                    <ProtectedRoute><Settings/></ProtectedRoute>
                } />

            </Routes>
        </BrowserRouter>
    );
}
