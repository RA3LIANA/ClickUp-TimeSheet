import React, { useState, useEffect } from "react";
import "./index.css";

const TOTAL_HOURS = 40;
const WEEKS = 8;

export default function TimeTracking() {
  const [userName, setUserName] = useState("");
  const [projects, setProjects] = useState([]);
  const [data, setData] = useState({});
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const userRes = await fetch("/api/user"); // GET username
      const projRes = await fetch("/api/projects"); // GET project list
      const hoursRes = await fetch("/api/timesheet"); // GET timesheet data

      const userData = await userRes.json();
      const projData = await projRes.json();
      const hoursData = await hoursRes.json();

      setUserName(userData.name || "User");
      setProjects(projData);

      // Merge backend data with initial structure
      const initData = {};
      projData.forEach((proj) => {
        initData[proj] = hoursData[proj] || Array(WEEKS).fill("");
      });
      setData(initData);
    } catch (err) {
      console.error("Error loading data", err);
    }
  };

  const handleChange = (proj, weekIndex, value) => {
    const newData = { ...data };
    newData[proj][weekIndex] = value;
    setData(newData);
  };

  const calculateRemaining = (weekIndex) => {
    let used = 0;
    projects.forEach((proj) => {
      used += Number(data[proj][weekIndex]) || 0;
    });
    return TOTAL_HOURS - used;
  };

  const saveData = async () => {
    try {
      await fetch("/api/timesheet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      setIsEditing(false);
      alert("Timesheet saved!");
    } catch (err) {
      console.error("Error saving timesheet", err);
    }
  };

  return (
  <div className="p-6">
    {/* Header */}
    <div className="flex justify-between items-center p-8 mb-6">
      <img
        src="https://24386432.fs1.hubspotusercontent-na1.net/hubfs/24386432/L5-AI-Logo.svg"
        alt="Logo"
        className="h-10 mb-2"
      />
      <span className="font-medium text-lg mb-4">{userName}Username</span>
      <div className="flex gap-4">
        <button
          onClick={() => setIsEditing(!isEditing)}
          className="bg-pink-300 hover:bg-pink-400 text-white px-4 py-1 rounded-full"
        >
          {isEditing ? "Cancel" : "Edit"}
        </button>
        <button className="bg-red-300 hover:bg-red-400 text-white px-4 py-1 rounded-full">
          Logout
        </button>
      </div>
    </div>

    {/* Table */}
    <div className="overflow-x-auto rounded-lg border-4 border-pink-300 p-4">
      <table className="min-w-full border-collapse text-sm">
        <thead>
          <tr className="bg-pink-100">
            <th className="p-2 border border-gray-300 text-left">Project</th>
            {[...Array(WEEKS)].map((_, i) => (
              <th
                key={i}
                className="p-2 border border-gray-300 text-center"
              >
                Week {i + 1}
                <div className="text-xs text-gray-500">mm/dd/yyyy</div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {/* Total Hours Row */}
          <tr>
            <td className="p-2 border border-gray-300 font-semibold">
              Total Hours
            </td>
            {[...Array(WEEKS)].map((_, i) => (
              <td
                key={i}
                className="p-2 border border-gray-300 text-center"
              >
                {TOTAL_HOURS}
              </td>
            ))}
          </tr>

          {/* Projects */}
          {projects.map((proj) => (
            <tr key={proj}>
              <td className="p-2 border border-gray-300">{proj}</td>
              {[...Array(WEEKS)].map((_, i) => (
                <td
                  key={i}
                  className="p-2 border border-gray-300 text-center"
                >
                  {isEditing ? (
                    <input
                      type="number"
                      value={data[proj]?.[i] || ""}
                      onChange={(e) =>
                        handleChange(proj, i, e.target.value)
                      }
                      className="w-16 border rounded p-1 text-center"
                    />
                  ) : (
                    data[proj]?.[i] || ""
                  )}
                </td>
              ))}
            </tr>
          ))}

          {/* Remaining Hours */}
          <tr>
            <td className="p-2 border border-gray-300 font-semibold">
              Remaining Hours
            </td>
            {[...Array(WEEKS)].map((_, i) => (
              <td
                key={i}
                className="p-2 border border-gray-300 text-center"
              >
                {calculateRemaining(i)}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>

    {/* Save Button */}
    {isEditing && (
      <div className="mt-4 flex justify-center">
        <button
          onClick={saveData}
          className="bg-green-400 hover:bg-green-500 text-white px-6 py-2 rounded-lg"
        >
          Save Changes
        </button>
      </div>
    )}
  </div>
);

}
