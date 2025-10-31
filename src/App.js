import React, { useState, useEffect } from 'react';
import {
  Clock,
  DollarSign,
  Play,
  Square,
  Plus,
  Edit,
  Trash2,
  Download,
  XCircle,
  Pause,
} from 'lucide-react';

const OPIBillingTimer = () => {
  const [running, setRunning] = useState(false);
  const [paused, setPaused] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [pausedTime, setPausedTime] = useState(0); // Total paused duration
  const [pauseStartTime, setPauseStartTime] = useState(null);
  const [currentSeconds, setCurrentSeconds] = useState(0);
  const [calls, setCalls] = useState([]);
  const [nextId, setNextId] = useState(1);
  const [defaultRate, setDefaultRate] = useState('0.60');
  const [activeRate, setActiveRate] = useState(null);
  const [lastDisplaySeconds, setLastDisplaySeconds] = useState(0);
  const [lastDisplayEarning, setLastDisplayEarning] = useState(0);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editingCall, setEditingCall] = useState(null);

  // Timer tick
  useEffect(() => {
    const interval = setInterval(() => {
      if (running && !paused && startTime) {
        const elapsed = Math.floor(
          (Date.now() - startTime - pausedTime) / 1000
        );
        setCurrentSeconds(elapsed);
        setLastDisplaySeconds(elapsed);
        const rate = parseFloat(activeRate || defaultRate);
        const earning = (elapsed / 60) * rate;
        setLastDisplayEarning(earning);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [running, paused, startTime, pausedTime, activeRate, defaultRate]);

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(
      2,
      '0'
    )}:${String(s).padStart(2, '0')}`;
  };

  const formatMoney = (value) => {
    return `$${parseFloat(value).toFixed(2)}`;
  };

  const startTimer = () => {
    setLastDisplaySeconds(0);
    setLastDisplayEarning(0);
    setRunning(true);
    setPaused(false);
    setStartTime(Date.now());
    setPausedTime(0);
    setPauseStartTime(null);
    setActiveRate(defaultRate);
    setCurrentSeconds(0);
  };

  const pauseTimer = () => {
    if (!running || paused) return;
    setPaused(true);
    setPauseStartTime(Date.now());
  };

  const resumeTimer = () => {
    if (!running || !paused) return;
    setPaused(false);
    const pauseDuration = Date.now() - pauseStartTime;
    setPausedTime(pausedTime + pauseDuration);
    setPauseStartTime(null);
  };

  const stopAndLog = () => {
    if (!running) return;

    // If paused, add the current pause duration
    let totalPausedTime = pausedTime;
    if (paused && pauseStartTime) {
      totalPausedTime += Date.now() - pauseStartTime;
    }

    const endTime = Date.now();
    const durationSeconds = Math.floor(
      (endTime - startTime - totalPausedTime) / 1000
    );
    const durationMin = parseFloat((durationSeconds / 60).toFixed(2));
    const rate = parseFloat(activeRate || defaultRate);
    const total = parseFloat((rate * durationMin).toFixed(2));

    const newCall = {
      id: nextId,
      start: new Date(startTime),
      end: new Date(endTime),
      duration_min: durationMin,
      rate: rate,
      total: total,
    };

    setCalls([...calls, newCall]);
    setNextId(nextId + 1);
    setRunning(false);
    setPaused(false);
    setStartTime(null);
    setActiveRate(null);
    setPausedTime(0);
    setPauseStartTime(null);
  };

  const deleteCall = (id) => {
    if (!window.confirm('Are you sure you want to delete this call?')) return;
    setCalls(calls.filter((c) => c.id !== id));
  };

  const clearAllCalls = () => {
    if (calls.length === 0) {
      alert('Call log is already empty.');
      return;
    }
    if (!window.confirm('Are you sure you want to delete ALL calls?')) return;
    setCalls([]);
    setNextId(1);
  };

  const exportCSV = () => {
    if (calls.length === 0) {
      alert('No calls to export. Add some calls first.');
      return;
    }

    const rows = [
      ['OPI Billing Timer Export'],
      ['Exported:', new Date().toLocaleString()],
      [],
      [
        'Call #',
        'Start Time',
        'End Time',
        'Duration (min)',
        'Rate ($/min)',
        'Total ($)',
      ],
      ...calls.map((c) => [
        c.id,
        c.start.toLocaleString(),
        c.end.toLocaleString(),
        c.duration_min.toFixed(2),
        c.rate.toFixed(2),
        c.total.toFixed(2),
      ]),
      [],
      [
        'TOTALS',
        '',
        '',
        calls.reduce((sum, c) => sum + c.duration_min, 0).toFixed(2),
        '',
        calls.reduce((sum, c) => sum + c.total, 0).toFixed(2),
      ],
      ['Total Calls:', calls.length],
    ];

    const csv = rows.map((row) => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `opi_calls_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const totalCalls = calls.length;
  const totalMinutes = calls.reduce((sum, c) => sum + c.duration_min, 0);
  const totalEarned = calls.reduce((sum, c) => sum + c.total, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-center text-slate-800 mb-8 mt-4">
          OPI Billing Timer
        </h1>

        {/* Current Call Timer */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-slate-700 mb-4 flex items-center gap-2">
            <Clock className="w-6 h-6" />
            Current Call Timer
            {paused && (
              <span className="text-orange-600 text-sm ml-2">(PAUSED)</span>
            )}
          </h2>

          <div className="flex items-center justify-center gap-8 mb-6">
            <div className="text-center">
              <div className="text-sm text-slate-600 mb-1">Time:</div>
              <div
                className={`text-5xl font-bold font-mono ${
                  paused ? 'text-orange-600' : 'text-slate-800'
                }`}
              >
                {formatTime(lastDisplaySeconds)}
              </div>
            </div>
            <div className="text-center">
              <div className="text-sm text-slate-600 mb-1">Earning:</div>
              <div
                className={`text-5xl font-bold font-mono ${
                  paused ? 'text-orange-600' : 'text-emerald-600'
                }`}
              >
                {formatMoney(lastDisplayEarning)}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-slate-700">
                Rate ($/min):
              </label>
              <input
                type="number"
                step="0.01"
                value={defaultRate}
                onChange={(e) => setDefaultRate(e.target.value)}
                className="w-24 px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={running}
              />
            </div>
            <button
              onClick={startTimer}
              disabled={running}
              className="flex items-center gap-2 px-6 py-2 bg-emerald-600 text-white rounded-lg font-bold hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
            >
              <Play className="w-5 h-5" />
              Start Call
            </button>

            {!paused ? (
              <button
                onClick={pauseTimer}
                disabled={!running}
                className="flex items-center gap-2 px-6 py-2 bg-amber-600 text-white rounded-lg font-bold hover:bg-amber-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
              >
                <Pause className="w-5 h-5" />
                Pause
              </button>
            ) : (
              <button
                onClick={resumeTimer}
                disabled={!running}
                className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
              >
                <Play className="w-5 h-5" />
                Resume
              </button>
            )}

            <button
              onClick={stopAndLog}
              disabled={!running}
              className="flex items-center gap-2 px-6 py-2 bg-orange-600 text-white rounded-lg font-bold hover:bg-orange-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
            >
              <Square className="w-5 h-5" />
              End & Log Call
            </button>
          </div>
        </div>

        {/* Call Log */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-slate-700 mb-4">Call Log</h2>

          <div className="overflow-x-auto mb-4">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-slate-200">
                  <th className="text-center py-3 px-2 text-sm font-bold text-slate-700">
                    #
                  </th>
                  <th className="text-center py-3 px-2 text-sm font-bold text-slate-700">
                    Start Time
                  </th>
                  <th className="text-center py-3 px-2 text-sm font-bold text-slate-700">
                    End Time
                  </th>
                  <th className="text-center py-3 px-2 text-sm font-bold text-slate-700">
                    Duration (min)
                  </th>
                  <th className="text-center py-3 px-2 text-sm font-bold text-slate-700">
                    Rate ($/min)
                  </th>
                  <th className="text-center py-3 px-2 text-sm font-bold text-slate-700">
                    Total ($)
                  </th>
                  <th className="text-center py-3 px-2 text-sm font-bold text-slate-700">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {calls.map((call) => (
                  <tr
                    key={call.id}
                    className="border-b border-slate-100 hover:bg-slate-50"
                  >
                    <td className="text-center py-3 px-2 text-sm">{call.id}</td>
                    <td className="text-center py-3 px-2 text-sm">
                      {call.start.toLocaleString()}
                    </td>
                    <td className="text-center py-3 px-2 text-sm">
                      {call.end.toLocaleString()}
                    </td>
                    <td className="text-center py-3 px-2 text-sm">
                      {call.duration_min.toFixed(2)}
                    </td>
                    <td className="text-center py-3 px-2 text-sm">
                      ${call.rate.toFixed(2)}
                    </td>
                    <td className="text-center py-3 px-2 text-sm font-bold text-emerald-600">
                      ${call.total.toFixed(2)}
                    </td>
                    <td className="text-center py-3 px-2">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => {
                            setEditingCall(call);
                            setShowEditDialog(true);
                          }}
                          className="p-1 text-orange-600 hover:bg-orange-100 rounded"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteCall(call.id)}
                          className="p-1 text-red-600 hover:bg-red-100 rounded"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {calls.length === 0 && (
              <div className="text-center py-8 text-slate-500">
                No calls logged yet
              </div>
            )}
          </div>

          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setShowAddDialog(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 text-sm"
            >
              <Plus className="w-4 h-4" />
              Add Call Manually
            </button>
            <button
              onClick={clearAllCalls}
              className="flex items-center gap-2 px-4 py-2 bg-slate-600 text-white rounded-lg font-bold hover:bg-slate-700 text-sm"
            >
              <XCircle className="w-4 h-4" />
              Clear All
            </button>
          </div>
        </div>

        {/* Summary & Export */}
        <div className="bg-slate-800 rounded-xl shadow-lg p-6 flex items-center justify-between flex-wrap gap-4">
          <div className="flex gap-8 flex-wrap">
            <div>
              <div className="text-white font-bold text-sm mb-1">
                Total Calls:
              </div>
              <div className="text-blue-400 font-bold text-xl">
                {totalCalls}
              </div>
            </div>
            <div>
              <div className="text-white font-bold text-sm mb-1">
                Total Minutes:
              </div>
              <div className="text-blue-400 font-bold text-xl">
                {totalMinutes.toFixed(2)}
              </div>
            </div>
            <div>
              <div className="text-white font-bold text-sm mb-1">
                Total Earned:
              </div>
              <div className="text-emerald-400 font-bold text-xl">
                {formatMoney(totalEarned)}
              </div>
            </div>
          </div>
          <button
            onClick={exportCSV}
            className="flex items-center gap-2 px-6 py-3 bg-teal-600 text-white rounded-lg font-bold hover:bg-teal-700"
          >
            <Download className="w-5 h-5" />
            Export to CSV
          </button>
        </div>
      </div>

      {/* Add Call Dialog */}
      {showAddDialog && (
        <AddCallDialog
          onClose={() => setShowAddDialog(false)}
          onSave={(call) => {
            setCalls([...calls, { ...call, id: nextId }]);
            setNextId(nextId + 1);
            setShowAddDialog(false);
          }}
          defaultRate={defaultRate}
        />
      )}

      {/* Edit Call Dialog */}
      {showEditDialog && editingCall && (
        <EditCallDialog
          call={editingCall}
          onClose={() => {
            setShowEditDialog(false);
            setEditingCall(null);
          }}
          onSave={(updatedCall) => {
            setCalls(
              calls.map((c) => (c.id === updatedCall.id ? updatedCall : c))
            );
            setShowEditDialog(false);
            setEditingCall(null);
          }}
        />
      )}
    </div>
  );
};

const AddCallDialog = ({ onClose, onSave, defaultRate }) => {
  const [startTime, setStartTime] = useState(
    new Date().toISOString().slice(0, 16)
  );
  const [endTime, setEndTime] = useState(new Date().toISOString().slice(0, 16));
  const [duration, setDuration] = useState('0.00');
  const [rate, setRate] = useState(defaultRate);

  const handleSave = () => {
    try {
      const start = startTime ? new Date(startTime) : null;
      const end = endTime ? new Date(endTime) : null;
      let durationMin = parseFloat(duration);
      const rateVal = parseFloat(rate);

      if (duration && parseFloat(duration) > 0) {
        durationMin = parseFloat(duration);
      } else if (start && end) {
        if (end < start) {
          alert('End time must be after start time.');
          return;
        }
        durationMin = (end - start) / 1000 / 60;
      } else {
        alert('Provide either Duration or both Start and End times.');
        return;
      }

      if (durationMin < 0 || rateVal < 0) {
        alert('Values must be non-negative.');
        return;
      }

      let finalStart = start;
      let finalEnd = end;

      if (!start || !end) {
        finalEnd = new Date();
        finalStart = new Date(finalEnd.getTime() - durationMin * 60 * 1000);
      }

      const total = parseFloat((rateVal * durationMin).toFixed(2));

      onSave({
        start: finalStart,
        end: finalEnd,
        duration_min: parseFloat(durationMin.toFixed(2)),
        rate: rateVal,
        total: total,
      });
    } catch (error) {
      alert(`Error: ${error.message}`);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl p-6 max-w-md w-full">
        <h3 className="text-xl font-bold text-slate-800 mb-4">
          Add Call Manually
        </h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Start Time:
            </label>
            <input
              type="datetime-local"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              End Time:
            </label>
            <input
              type="datetime-local"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Duration (minutes):
            </label>
            <input
              type="number"
              step="0.01"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Rate ($/min):
            </label>
            <input
              type="number"
              step="0.01"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={handleSave}
            className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-lg font-bold hover:bg-emerald-700"
          >
            Save
          </button>
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 bg-slate-600 text-white rounded-lg font-bold hover:bg-slate-700"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

const EditCallDialog = ({ call, onClose, onSave }) => {
  const [startTime, setStartTime] = useState(
    call.start.toISOString().slice(0, 16)
  );
  const [endTime, setEndTime] = useState(call.end.toISOString().slice(0, 16));
  const [duration, setDuration] = useState(call.duration_min.toString());
  const [rate, setRate] = useState(call.rate.toString());

  const handleSave = () => {
    try {
      const start = new Date(startTime);
      const end = new Date(endTime);
      const durationMin = parseFloat(duration);
      const rateVal = parseFloat(rate);

      if (durationMin < 0 || rateVal < 0) {
        alert('Values must be non-negative.');
        return;
      }

      const total = parseFloat((rateVal * durationMin).toFixed(2));

      onSave({
        ...call,
        start,
        end,
        duration_min: parseFloat(durationMin.toFixed(2)),
        rate: rateVal,
        total: total,
      });
    } catch (error) {
      alert(`Error: ${error.message}`);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl p-6 max-w-md w-full">
        <h3 className="text-xl font-bold text-slate-800 mb-4">
          Edit Call #{call.id}
        </h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Start Time:
            </label>
            <input
              type="datetime-local"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              End Time:
            </label>
            <input
              type="datetime-local"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Duration (minutes):
            </label>
            <input
              type="number"
              step="0.01"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Rate ($/min):
            </label>
            <input
              type="number"
              step="0.01"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={handleSave}
            className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-lg font-bold hover:bg-emerald-700"
          >
            Save
          </button>
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 bg-slate-600 text-white rounded-lg font-bold hover:bg-slate-700"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default OPIBillingTimer;
