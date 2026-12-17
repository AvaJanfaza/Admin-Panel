import { createBrowserRouter } from "react-router-dom";
import Login from "../Pages/Login";
import Layout from "../Layout";

const router = createBrowserRouter([
    {
        path : "login",
        element : <Login/>
    },
    {
        path : "/",
        element : <Layout/>
    },
]);

export default router;