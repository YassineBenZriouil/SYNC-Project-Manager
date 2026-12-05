import { Routes, Route } from "react-router-dom";
import Header from "../static/header";
import Footer from "../static/footer";
import Home from "../landing/home";
import About from "../landing/about";
import Features from "../landing/features";
import Login from "../auth/login";
import Register from "../auth/register";
import Logout from "../auth/logout";

const LandingLayout = () => {
    return (
        <div className="flex min-h-dvh flex-col bg-bg-page text-text-primary">
            <Header />
            <main className="flex flex-1 flex-col">
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/about" element={<About />} />
                    <Route path="/features" element={<Features />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/logout" element={<Logout />} />
                    <Route path="*" element={<Home />} />
                </Routes>
            </main>
            <Footer />
        </div>
    );
};

export default LandingLayout;
