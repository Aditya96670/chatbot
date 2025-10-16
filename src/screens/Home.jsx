import React, { useContext, useState, useEffect } from "react";
import { UserContext } from "../context/user.context";
import axios from "../config/axios";
import { useNavigate } from "react-router-dom";

const Home = () => {
  const { user } = useContext(UserContext);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [project, setProject] = useState([]);

  const navigate = useNavigate()

  function createProject(e) {
    const token = localStorage.getItem("token");

    e.preventDefault();
    console.log("Project created:", { projectName });
    axios
      .post(
        "/projects/create",
        {
          name: projectName,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`, // backend will read this
          },
        }
      )
      .then((res) => {
        console.log(res);
        setIsModalOpen(false);
      })
      .catch((error) => {
        console.log(error);
      });
  }
  useEffect(() => {
    axios
      .get("/projects/all")
      .then((res) => {
        setProject(res.data.project);
      })
      .catch((err) => {
        console.log(err);
      });
  }, []);
  return (
    <main className="p-4">
      <div className="projects flex flex-wrap gap-3">
        <button
          onClick={() => setIsModalOpen(true)}
          className="project p-4 border border-slate-300 rounded-md"
        >
          {" "}
          New Project
          <i className="ri-link"></i>
        </button>

        {project.map((project) => (
          <div key={project._id} 
          onClick={() => {
            navigate(`/project`,{
                state: { project }
            })
          }}
          className="project flex flex-col gap-2 cursor-pointer p-4 border-slate-300 rounded-md min-w-52 hover:bg-slate-200">
           <h2
           className="font-semibold"
           > {project.name}</h2>
                    
           <div className="flex gap-2">
        <p>     <i className="ri-user-line"></i> <small> collaborator </small>: </p>
             {project.users.length}
           </div>

          </div>
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-lg w-full max-w-md p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              Create Project
            </h2>

            <form onSubmit={createProject} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">
                  Project Name
                </label>
                <input
                  type="text"
                  placeholder="Enter project name"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
};

export default Home;
  