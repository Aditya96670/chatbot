import React,{ useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from '../config/axios'
import { UserContext } from '../context/user.context'


const Login = () => {


     const [ email, setEmail ] = useState('')
     const [ password, setPassword ] = useState('')
      
     const { setUser } = useContext(UserContext)

      const navigate = useNavigate()
      
     function submitHandler(e) {
      e.preventDefault()

        axios.post('/users/login',{
            email,
            password
        }).then((res) => {
           localStorage.setItem('token',res.data.token)
           setUser(res.data.user)

            navigate('/')
        }).catch((err) => {
            console.log(err.response.data);
            
        })
      }


  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-900">
      <div className="w-full max-w-md bg-gray-800 p-8 rounded-2xl shadow-lg">
        <h2 className="text-3xl font-bold text-white text-center mb-6">Login</h2>

        <form onSubmit={submitHandler}  className="space-y-5">
          {/* Email */}
          <div>
            <label className="block text-sm text-gray-300 mb-1">Email</label>
            <input

            onChange={(e) => setEmail(e.target.value)}
              type="email"
              placeholder="Enter your email"
              className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm text-gray-300 mb-1">Password</label>
            <input
            onChange={(e) => setPassword(e.target.value)}
              type="password"
              placeholder="Enter your password"
              className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-white font-semibold transition"
          >
            Login
          </button>
        </form>

        {/* Navigation */}
        <p className="text-gray-400 text-sm text-center mt-6">
          Don’t have an account?{" "}
          <Link to="/register" className="text-indigo-400 hover:underline">
            register
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
