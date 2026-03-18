import { useState, useEffect } from 'react';
import './App.css';

interface Skill {
  id: string;
  name: string;
  completed: boolean;
}

type FilterType = 'All' | 'Pending' | 'Completed';

function App() {
  const [skills, setSkills] = useState<Skill[]>(() => {
    // Load skills from localStorage on initial render
    const savedSkills = localStorage.getItem('skillTracker_skills');
    if (savedSkills) {
      try {
        return JSON.parse(savedSkills);
      } catch (e) {
        console.error("Error parsing skills from localStorage", e);
        return [];
      }
    }
    return [];
  });

  const [inputValue, setInputValue] = useState('');
  const [filter, setFilter] = useState<FilterType>('All');

  // Save to localStorage whenever skills change
  useEffect(() => {
    localStorage.setItem('skillTracker_skills', JSON.stringify(skills));
  }, [skills]);

  const addSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedInput = inputValue.trim();
    if (!trimmedInput) return;

    const newSkill: Skill = {
      id: crypto.randomUUID(), // simple unique id
      name: trimmedInput,
      completed: false
    };

    setSkills([...skills, newSkill]);
    setInputValue('');
  };

  const toggleSkill = (id: string) => {
    setSkills(skills.map(skill => 
      skill.id === id ? { ...skill, completed: !skill.completed } : skill
    ));
  };

  const deleteSkill = (id: string) => {
    setSkills(skills.filter(skill => skill.id !== id));
  };

  const completedCount = skills.filter(skill => skill.completed).length;
  const totalCount = skills.length;
  const progressPercentage = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  const filteredSkills = skills.filter(skill => {
    if (filter === 'Completed') return skill.completed;
    if (filter === 'Pending') return !skill.completed;
    return true; // All
  });

  return (
    <div className="app-container">
      <header className="header">
        <h1>Skill Tracker</h1>
        <p className="subtitle">Track your learning journey</p>
      </header>

      <div className="progress-section">
        <div className="progress-header">
          <span>Progress</span>
          <span>{completedCount} / {totalCount} completed ({progressPercentage}%)</span>
        </div>
        <div className="progress-bar-container">
          <div 
            className="progress-bar-fill" 
            style={{ width: `${progressPercentage}%` }}
          ></div>
        </div>
      </div>

      <form className="add-form" onSubmit={addSkill}>
        <input 
          type="text" 
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Add a new skill (e.g., React, DSA)"
          className="skill-input"
        />
        <button type="submit" className="add-button">
          Add Skill
        </button>
      </form>

      <div className="filter-container">
        {(['All', 'Pending', 'Completed'] as FilterType[]).map(f => (
          <button 
            key={f}
            className={`filter-button ${filter === f ? 'active' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      <ul className="skill-list">
        {filteredSkills.length === 0 ? (
          <p className="empty-message">No skills found. Add some!</p>
        ) : (
          filteredSkills.map(skill => (
            <li key={skill.id} className={`skill-item ${skill.completed ? 'completed' : ''}`}>
              <label className="checkbox-container">
                <input 
                  type="checkbox" 
                  checked={skill.completed} 
                  onChange={() => toggleSkill(skill.id)}
                />
                <span className="checkmark"></span>
                <span className="skill-name">{skill.name}</span>
              </label>
              <button 
                className="delete-button" 
                onClick={() => deleteSkill(skill.id)}
                aria-label={`Delete ${skill.name}`}
              >
                Delete
              </button>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}

export default App;
