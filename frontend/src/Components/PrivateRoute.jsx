import config from "../config";
// Components/PrivateRoute.jsx
import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Outlet, Navigate } from "react-router-dom";
import { signoutSuccess } from "../redux/user/userSlice";

const PrivateRoute = () => {
  const { currentUser } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const [isAuthenticated, setIsAuthenticated] = useState(null);
  useEffect(() => {
    const verifyToken = async () => {
      try {
        const response = await fetch(
          `${config.API_URL}/api/v1/protectedRoute`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            credentials: "include",
          }
        );

        if (response.ok) {
          setIsAuthenticated(true);
        } else {
          throw new Error("Unauthorized");
        }
      } catch (error) {
        dispatch(signoutSuccess());
        localStorage.clear();
        setIsAuthenticated(false);
      }
    };

    if (currentUser) {
      verifyToken();
    } else {
      setIsAuthenticated(false);
    }
  }, [currentUser, dispatch]);

  if (isAuthenticated === null) {
    return null;
  }

  return isAuthenticated ? <Outlet /> : <Navigate to="/login" />;
};

export default PrivateRoute;
