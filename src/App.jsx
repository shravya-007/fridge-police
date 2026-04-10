// FridgePolice App
import { useState } from "react";

export default function App() {
  const [items, setItems] = useState([]);
  const [name, setName] = useState("");

  // ➕ Add Item (Scenario 3 handled with unique ID)
  const addItem = () => {
    if (!name) return;

    const newItem = {
      id: Date.now(), // unique ID (fixes identical item issue)
      name,
      quantity: 100,
      requests: [],
      spoiled: false,
    };

    setItems([...items, newItem]);
    setName("");
  };

  // 🙋 Request Food (Scenario 1: Prevent over-request)
  const requestFood = (id, user, amount) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id || item.spoiled) return item;

        const totalRequested = item.requests.reduce(
          (sum, r) => sum + r.amount,
          0
        );

        if (totalRequested + amount > item.quantity) {
          alert("❌ Not enough food left!");
          return item;
        }

        return {
          ...item,
          requests: [
            ...item.requests,
            { user, amount, approved: false },
          ],
        };
      })
    );
  };

  // ✅ Approve Request
  const approveRequest = (itemId, index) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;

        const updatedRequests = [...item.requests];
        updatedRequests[index].approved = true;

        return { ...item, requests: updatedRequests };
      })
    );
  };

  // 🍽️ Consume Food
  const consumeFood = (itemId, index) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;

        const request = item.requests[index];

        if (!request.approved) {
          alert("❌ Not approved yet!");
          return item;
        }

        return {
          ...item,
          quantity: item.quantity - request.amount,
          requests: item.requests.filter((_, i) => i !== index),
        };
      })
    );
  };

  // 🧊 Mark Spoiled (Scenario 2: Clear stale requests)
  const markSpoiled = (id) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, spoiled: true, requests: [] }
          : item
      )
    );
  };

  // 👻 Manual Fix (Scenario 4: Reality correction)
  const correctQuantity = (id, newQty) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: newQty } : item
      )
    );
  };

  return (
    <div style={{ padding: "20px", fontFamily: "Arial" }}>
      <h1>FridgePolice 🚔</h1>

      {/* Add Item */}
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Enter food name"
      />
      <button onClick={addItem}>Add Item</button>

      <hr />

      {/* Show Items */}
      {items.length === 0 && <p>No food items yet</p>}

      {items.map((item) => (
        <div
          key={item.id}
          style={{
            border: "1px solid black",
            padding: "10px",
            marginBottom: "10px",
          }}
        >
          <h3>
            {item.name} — {item.quantity}% left{" "}
            {item.spoiled && "❌ Spoiled"}
          </h3>

          {/* Actions */}
          <button
            onClick={() => requestFood(item.id, "User", 25)}
          >
            Request 25%
          </button>

          <button onClick={() => markSpoiled(item.id)}>
            Mark Spoiled
          </button>

          <button onClick={() => correctQuantity(item.id, 0)}>
            Mark Empty
          </button>

          {/* Requests */}
          <h4>Requests:</h4>
          {item.requests.length === 0 && <p>No requests</p>}

          {item.requests.map((req, index) => (
            <div key={index}>
              👤 {req.user} wants {req.amount}% —{" "}
              {req.approved ? "✅ Approved" : "⏳ Pending"}

              {!req.approved && (
                <button
                  onClick={() =>
                    approveRequest(item.id, index)
                  }
                >
                  Approve
                </button>
              )}

              {req.approved && (
                <button
                  onClick={() =>
                    consumeFood(item.id, index)
                  }
                >
                  Consume
                </button>
              )}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}