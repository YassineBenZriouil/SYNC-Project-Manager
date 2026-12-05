import Header from "../static/header";
import Footer from "../static/footer";
import { Routes, Route } from "react-router-dom";
import Home from "../landing/home";
import About from "../landing/about";
import Features from "../landing/features";
import Login from "../auth/login";
import Register from "../auth/register";
import Logout from "../auth/logout";

const LandingLayout = () => {
    return (
        <>
            <Header />{" "}
            <Routes>
                <Route path="/" element={<Home />} />{" "}
                <Route path="/about" element={<About />} />{" "}
                <Route path="/features" element={<Features />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/logout" element={<Logout />} />
            </Routes>
            <Footer />
        </>
    );
};

export default LandingLayout;
