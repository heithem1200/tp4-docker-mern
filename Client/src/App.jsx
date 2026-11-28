import React, { useEffect, useState } from "react";

function App() {
  const [message, setMessage] = useState("");
  const [database, setDatabase] = useState("");

  useEffect(() => {
    fetch("http://localhost:9000/api/health")
      .then((response) => response.json())
      .then((data) => {
        setMessage(data.message);
        setDatabase(data.database);
      })
      .catch((error) => console.error('Erreur:', error));
  }, []);

  return (
    <div>
      <h1>{message}</h1>
      {database && <p>MongoDB : {database}</p>}
    </div>
  );
}

export default App;
