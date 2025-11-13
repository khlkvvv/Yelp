import React, { useEffect, useState } from 'react';
import { Amplify, API, graphqlOperation } from 'aws-amplify';
import { createTodo } from './graphql/mutations';
import { listTodos } from './graphql/queries';
import { withAuthenticator, Button } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';
import './App.css';

import awsExports from './aws-exports';
Amplify.configure(awsExports);

const initialState = { name: '', description: '', city: '' };

const App = ({ signOut, user }) => {
  const [formState, setFormState] = useState(initialState);
  const [todos, setTodos] = useState([
    { id: 1, name: 'Plow Center', description: 'Our restaurant sell uzbek national foods', city: 'Tashkent' },
    { id: 2, name: 'Somsamisan Somsa', description: 'In our restuaran have more than 10 types of somsa', city: 'Jizzakx' },
  ]);
  const [showCreateRestaurant, setShowCreateRestaurant] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    const storedTodos = JSON.parse(localStorage.getItem('todos'));
    if (storedTodos && Array.isArray(storedTodos)) {
      setTodos(storedTodos);
    } else {
      fetchTodos(); 
    }
  }, []);

  function setInput(key, value) {
    setFormState({ ...formState, [key]: value });
  }

  async function fetchTodos() {
    try {
      const todoData = await API.graphql(graphqlOperation(listTodos));
      const todos = todoData.data.listTodos.items;
      setTodos(todos);
    } catch (err) {
      console.log('error fetching todos');
    }
  }

  async function addTodo() {
    try {
      if (!formState.name || !formState.description || !formState.city) return;
      const todo = { ...formState };
      const updatedTodos = [...todos, todo];
      setTodos(updatedTodos);
      setFormState(initialState);
      await API.graphql(graphqlOperation(createTodo, { input: todo }));
      localStorage.setItem('todos', JSON.stringify(updatedTodos));
      setShowCreateRestaurant(false); // Close the create restaurant form
    } catch (err) {
      console.log('error creating todo:', err);
    }
  }

  const toggleDropdown = () => {
    setShowDropdown((prevState) => !prevState);
  };

  return (
    <div>
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbarItems">
          <span className="projectName">
            <h3>
              Yelp
            </h3>
          </span>
          <Button onClick={() => setShowCreateRestaurant(true)} className="createRestaurantButton">
            Create Restaurant
          </Button>
          <div className="userProfileDropdown">
            <Button onClick={toggleDropdown} className="userNameButton">
              {user.username} ▼
            </Button>
            {showDropdown && (
              <div className="dropdownContent">
                <div className="dropdownItem" onClick={signOut}>
                  Logout
                </div>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Create Restaurant Form */}
      {showCreateRestaurant && (
        <div className="createRestaurantFormOverlay">
          <div className="createRestaurantForm">
            <button className="closeButton" onClick={() => setShowCreateRestaurant(false)}>
              X
            </button>
            <h2>Create Restaurant</h2>
            <input
              onChange={(event) => setInput('name', event.target.value)}
              className="input"
              value={formState.name}
              placeholder="Name"
            />
            <input
              onChange={(event) => setInput('description', event.target.value)}
              className="input"
              value={formState.description}
              placeholder="Description"
            />
            <input
              onChange={(event) => setInput('city', event.target.value)}
              className="input"
              value={formState.city}
              placeholder="City"
            />
            <Button onClick={addTodo} className="createRestaurantFormButton">
              Create Restaurant
            </Button>
          </div>
        </div>
      )}

      {/* Header Section */}
      <header className="header">
        <h2>Nice Restaurants List</h2>
        <table className="restaurantTable">
          <thead>
            <tr style={{ backgroundColor: '#DCDCDC' }}>
              <th className="tableHeader">Restaurant Name</th>
              <th className="tableHeader">Description</th>
              <th className="tableHeader">Location City</th>
            </tr>
          </thead>
          <tbody>
            {todos.map((todo) => (
              <tr key={todo.id} className="restaurantRow">
                <td className="tableData">{todo.name}</td>
                <td className="tableData">{todo.description}</td>
                <td className="tableData">{todo.city}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </header>
    </div>
  );
};

export default withAuthenticator(App);
