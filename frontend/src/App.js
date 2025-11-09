import './App.css';

import {
  useEffect,
  useState,
} from 'react';

import axios from 'axios';

const API = "http://localhost:3001/api";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [todoText, setTodoText] = useState("");
  const [todos, setTodos] = useState([]);

  // AUTH FUNCTIONS
  const register = async () => {
    try {
      await axios.post(`${API}/auth/register`, { email, password });
      alert("Registered successfully. Please login.");
    } catch (err) {
      alert(err.response?.data?.error || "Registration failed");
    }
  };

  const login = async () => {
    try {
      const res = await axios.post(`${API}/auth/login`, { email, password });
      localStorage.setItem("token", res.data.token);
      setToken(res.data.token);
    } catch (err) {
      alert(err.response?.data?.error || "Login failed");
    }
  };

  // TODOS FUNCTIONS
  const fetchTodos = async () => {
    try {
      const res = await axios.get(`${API}/todos`, {
        headers: { Authorization: token },
      });
      setTodos(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const addTodo = async () => {
    if (!todoText.trim()) return;
    try {
      await axios.post(
        `${API}/todos`,
        { text: todoText },
        { headers: { Authorization: token } }
      );
      setTodoText("");
      fetchTodos();
    } catch (err) {
      console.error(err);
    }
  };

  const deleteTodo = async (id) => {
    try {
      await axios.delete(`${API}/todos/${id}`, {
        headers: { Authorization: token },
      });
      fetchTodos();
    } catch (err) {
      console.error(err);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken("");
    setTodos([]);
  };

  useEffect(() => {
    if (token) fetchTodos();
  }, [token]);

  // RENDER
  if (!token) {
    return (
      <div style={{ padding: "2rem" }}>
        <h2>Login / Register</h2>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{ marginRight: "0.5rem" }}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ marginRight: "0.5rem" }}
        />
        <button type="button" onClick={register} style={{ marginRight: "0.5rem" }}>
          Register
        </button>
        <button type="button" onClick={login}>Login</button>
      </div>
    );
  }

  return (
    <div style={{ padding: "2rem" }}>
      <h2>Todo List</h2>
      <input
        value={todoText}
        onChange={(e) => setTodoText(e.target.value)}
        placeholder="Add new todo"
        style={{ marginRight: "0.5rem" }}
      />
      <button type="button" onClick={addTodo}>Add</button>
      <ul style={{ marginTop: "1rem" }}>
        {todos.map((todo) => (
          <li key={todo._id}>
            {todo.text}{" "}
            <button type="button" onClick={() => deleteTodo(todo._id)} style={{ marginLeft: "0.5rem" }}>
              Delete
            </button>
          </li>
        ))}
      </ul>
      <button type="button" onClick={logout} style={{ marginTop: "1rem" }}>
        Logout
      </button>
    </div>
  );
}

export default App;

