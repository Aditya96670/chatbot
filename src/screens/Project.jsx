import React, { useState, useEffect, useContext, useRef } from "react";
import { useLocation } from "react-router-dom";
import axiosInstance from "../config/axios";
import { UserContext } from "../context/user.context";
import {
  initializeSocket,
  receiveMessage,
  removeMessageListener,
  sendSocketMessage,
} from "../config/socket";

const Project = () => {
  const location = useLocation();
  const { user } = useContext(UserContext);
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [users, setUsers] = useState([]);
  const [selectedUserIds, setSelectedUserIds] = useState(new Set());
  const [input, setInput] = useState("");

  const messageBoxRef = useRef(null);

  // 🔹 Fetch all users
  const fetchUsers = async () => {
    try {
      const res = await axiosInstance.get("/users/all");
      if (res.data && Array.isArray(res.data.users)) {
        const filtered = res.data.users.filter((u) => u._id !== user?._id);
        setUsers(filtered);
      }
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [user]);

  // 🔹 Socket listener
  useEffect(() => {
    if (!user) return;

    initializeSocket(location.state?.project?._id);

    const handler = (data) => {
      // 🔹 Only append if message is not from sender
      if (data.sender !== user?.email) {
        appendIncomingMessage(data);
      }
    };

    receiveMessage("project-message", handler);

    return () => {
      removeMessageListener("project-message", handler);
    };
  }, [user, location.state?.project?._id]);

  // 🔹 Send message
  const sendMessage = () => {
    if (!input.trim()) return;

    const msg = {
      sender: user?.email || "Anonymous",
      text: input,
      time: new Date().toISOString(),
    };

    // 🔹 Show instantly for sender
    appendIncomingMessage(msg);

    // 🔹 Send to server
    sendSocketMessage("project-message", msg);

    setInput("");
  };

  // 🔹 Enter key
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // 🔹 Append message
  function appendIncomingMessage(messageObject) {
    const box = messageBoxRef.current;
    if (!box) return;

    const isSender = messageObject.sender === user?.email;

    const message = document.createElement("div");
    message.classList.add(
      "message",
      "max-w-56",
      "flex",
      "flex-col",
      "p-2",
      "rounded-md",
      "mb-2",
      "w-fit",
      "break-words"
    );

    if (isSender) {
      message.classList.add("ml-auto", "bg-blue-200", "text-black");
    } else {
      message.classList.add("mr-auto", "bg-slate-100", "text-black");
    }

    message.innerHTML = `
      <small class='opacity-65 text-xs'>${messageObject.sender}</small>
      <p class='text-sm break-words'>${messageObject.text}</p>
    `;

    box.appendChild(message);

    setTimeout(() => {
      box.scrollTo({ top: box.scrollHeight, behavior: "smooth" });
    }, 50);
  }

  // 🔹 Toggle user selection
  const handleUserClick = (id) => {
    setSelectedUserIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) newSet.delete(id);
      else newSet.add(id);
      return newSet;
    });
  };

  // 🔹 Add collaborator
  const addCollaborator = () => {
    if (!location.state?.project?._id) return;

    const usersArray = Array.from(selectedUserIds);
    if (usersArray.length === 0) return;

    axiosInstance
      .put("/projects/add-user", {
        projectId: location.state.project._id.toString(),
        users: usersArray,
      })
      .then(() => setIsModalOpen(false))
      .catch((err) => console.error("Error adding collaborator:", err));
  };

  return (
    <main className="h-screen w-screen flex">
      <section className="left flex flex-col h-full min-w-96 bg-slate-300">
        {/* HEADER */}
        <header className="flex justify-between items-center p-2 px-4 w-full bg-slate-100">
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex gap-2 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-lg"
          >
            <i className="ri-add-fill mr-1"></i>
            <p>Add Collaborator</p>
          </button>

          <button
            onClick={() => setIsSidePanelOpen(!isSidePanelOpen)}
            className="p-2"
          >
            <i className="ri-group-fill"></i>
          </button>
        </header>

        {/* CONVERSATION AREA */}
        <div className="conversation-area flex-grow flex flex-col bg-slate-300">
          <div
            ref={messageBoxRef}
            className="message-box flex-1 p-2 flex flex-col overflow-y-auto overflow-x-hidden scrollbar-hide"
          ></div>

          <div className="inputField w-full flex border-t bg-slate-200 flex-shrink-0">
            <input
              className="p-2 px-4 border-none outline-none flex-grow bg-slate-200"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Enter message"
            />
            <button
              onClick={sendMessage}
              className="px-5 bg-slate-950 text-white"
            >
              <i className="ri-send-plane-fill"></i>
            </button>
          </div>
        </div>

        {/* SIDE PANEL */}
        <div
          className={`sidePanel absolute top-0 left-0 h-full w-64 flex flex-col gap-2 bg-slate-50 transition-transform duration-300 ${
            isSidePanelOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <header className="flex justify-end p-2 px-3 bg-slate-200">
            <button onClick={() => setIsSidePanelOpen(false)} className="p-2">
              <i className="ri-close-fill"></i>
            </button>
          </header>

          <div className="users flex flex-col gap-2 p-2">
            {users.map((u) => (
              <div
                key={u._id}
                className="user cursor-pointer hover:bg-slate-200 p-2 flex items-center rounded-md"
              >
                <div className="aspect-square rounded-full w-10 h-10 flex-shrink-0 items-center justify-center text-white bg-slate-600 flex">
                  <i className="ri-user-fill"></i>
                </div>
                <div className="ml-2 flex-1 min-w-0">
                  <span className="font-medium break-words">{u.email}</span>
                  <small className="text-gray-500 break-words">{u._id}</small>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="relative bg-white rounded-xl shadow-lg w-11/12 max-w-md p-4">
            <header className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Select User</h2>
              <button onClick={() => setIsModalOpen(false)}>
                <i className="ri-close-fill text-xl"></i>
              </button>
            </header>

            <div className="flex flex-col gap-2 max-h-64 overflow-y-auto pb-16">
              {users.map((u) => (
                <div
                  key={u._id}
                  onClick={() => handleUserClick(u._id)}
                  className={`cursor-pointer p-3 rounded-md flex flex-col border hover:bg-blue-100 transition ${
                    selectedUserIds.has(u._id)
                      ? "bg-blue-200 border-blue-500"
                      : "bg-white"
                  }`}
                >
                  <span className="font-medium break-words">{u.email}</span>
                  <small className="text-gray-500 break-words">{u._id}</small>
                </div>
              ))}
            </div>

            <button
              onClick={addCollaborator}
              className="absolute bottom-4 left-4 right-4 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg"
            >
              Add Collaborators
            </button>
          </div>
        </div>
      )}
    </main>
  );
};

export default Project;
