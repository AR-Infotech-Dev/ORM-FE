import { X, ArrowUp, ArrowDown, Trash2, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import departmentPreTest from "../data/departmentPreTest.json";
import ActionButton from "@components/ui/ActionButton";
import FlyoutPanel from "@components/ui/FlyoutPanel";
import Spinner from "@components/ui/Spinner";

function PreTestForm({ isOpen, onClose, selectedDepartment, onAfterSave, menu_id }) {
  
  const loading = false;
  const fetchingDepartment = false;
  const departmentName = selectedDepartment?.department_name;
  const departmentData = departmentPreTest[departmentName] || { vitalFields: [], preTests: [] };

  const [vitalFields, setVitalFields] = useState(departmentData.vitalFields);
  const [preTests, setPreTests] = useState(departmentData.preTests);

  const handleClose = () => {
    onClose();
  };

  useEffect(() => {
    setVitalFields(departmentData.vitalFields);
    setPreTests(departmentData.preTests);
  }, [selectedDepartment]);

  const moveVital = (index, direction) => {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= vitalFields.length) return;

    const updated = [...vitalFields];
    [updated[index], updated[newIndex]] = [updated[newIndex], updated[index]];
    setVitalFields(updated);
  };

  const movePreTest = (index, direction) => {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= preTests.length) return;

    const updated = [...preTests];
    [updated[index], updated[newIndex]] = [updated[newIndex], updated[index]];
    setPreTests(updated);
  };

  const deletePreTest = (id) => {
    setPreTests((current) => current.filter((test) => test.id !== id));
  };

  const handleVitalChange = (id, field) => {
    setVitalFields((current) =>
      current.map((vital) => vital.id === id ? { ...vital, [field]: !vital[field] } : vital)
    );
  };

  const handleUnitChange = (id, value) => {
    setVitalFields((current) =>
      current.map((vital) => vital.id === id ? { ...vital, unit: value } : vital)
    );
  };
  return (
    <FlyoutPanel
      isOpen={isOpen}
      loading={fetchingDepartment}
      onClose={handleClose}
      title="Pre-Test/Vitals Configuration"
      panelClassName="!w-[740px] max-w-full"
      closeButton={
        <button className="flyout-close" onClick={handleClose} aria-label="Close panel">
          <X size={18} />
        </button>
      }
      footer={
        <ActionButton
          className={loading ? "bg-purple-200 cursor-not-allowed" : ""}
          disabled={loading}
          variant="flyoutPrimary"
         
        >
          {loading || fetchingDepartment ? <Spinner /> : null}
          Save Configuration
        </ActionButton>
      }
    >
      <div className="ws-main-container bg-teal-50">
        <div className="grid grid-cols-1 gap-4 mt-3 ml-3">

          {/* LEFT SIDE */}
          <div className="space-y-4">

            {/* VITAL FIELDS */}
            <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
              <div className="px-4 py-3">
                <h3 className="text-[15px] font-semibold text-slate-800">Vital fields</h3>
                <p className="text-[11px] text-slate-500 mt-1">Choose which vital signs to capture during patient check-in.</p>
              </div>

              <div className="mx-3 mb-3 overflow-hidden rounded-md border border-slate-200">
                <div className="grid grid-cols-[1.4fr_54px_66px_105px_65px] items-center gap-1 px-3 py-2 bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-600">
                  <div>Vital Field</div>
                  <div className="text-center">Visible</div>
                  <div className="text-center">Required</div>
                  <div>Unit</div>
                  <div className="text-center">Reorder</div>
                </div>

                {vitalFields.map((vital, index) => (
                  <div key={vital.id} className="grid grid-cols-[1.4fr_54px_66px_105px_65px] items-center gap-1 px-3 py-2 border-b border-slate-200 last:border-b-0">
                    <div className="text-[12px] text-slate-700">{vital.name}</div>

                    <div className="flex justify-center">
                      <input
                        type="checkbox"
                        checked={vital.visible}
                        onChange={() => handleVitalChange(vital.id, "visible")}
                        className="h-[17px] w-[17px] cursor-pointer accent-teal-500"
                      />
                    </div>

                    <div className="flex justify-center">
                      <input
                        type="checkbox"
                        checked={vital.required}
                        onChange={() => handleVitalChange(vital.id, "required")}
                        className="h-[17px] w-[17px] cursor-pointer accent-teal-500"
                      />
                    </div>

                    <select
                      value={vital.unit}
                      onChange={(e) => handleUnitChange(vital.id, e.target.value)}
                      className="h-[30px] w-full rounded-sm border border-slate-200 bg-white px-2 text-[10px] text-slate-700 outline-none"
                    >
                      <option value="mmHg">mmHg</option>
                      <option value="mg/dL">mg/dL</option>
                      <option value="°C">°C</option>
                      <option value="bpm">bpm</option>
                      <option value="%">%</option>
                      <option value="kg">kg</option>
                    </select>

                    <div className="flex justify-center gap-1">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => moveVital(index, -1)}
                        className="text-slate-400 hover:text-slate-700 disabled:opacity-30"
                      >
                        <ArrowUp size={16} />
                      </button>

                      <button
                        type="button"
                        disabled={index === vitalFields.length - 1}
                        onClick={() => moveVital(index, 1)}
                        className="text-slate-400 hover:text-slate-700 disabled:opacity-30"
                      >
                        <ArrowDown size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* REQUIRED PRE-TESTS */}
            <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
                <div>
                  <h3 className="text-[15px] font-semibold text-slate-800">Required pre-tests</h3>
                  <p className="text-[11px] text-slate-500 mt-1">Select tests that must be completed before consultation (for this department).</p>
                </div>

                <button
                  type="button"
                  className="flex items-center gap-1 rounded-md border border-teal-400 px-3 py-2 text-[11px] font-medium text-teal-600 hover:bg-teal-50"
                >
                  <Plus size={15} />
                  Add test
                </button>
              </div>

              <div className="grid grid-cols-[1fr_90px_55px] items-center gap-2 mx-3 mt-2 px-3 py-2 bg-slate-50 text-[11px] font-semibold text-slate-600">
                <div>Test name</div>
                <div className="text-center">Reorder</div>
                <div className="text-center">Action</div>
              </div>

              {preTests.map((test, index) => (
                <div key={test.id} className="grid grid-cols-[1fr_90px_55px] items-center gap-2 mx-3 px-3 py-2 border-t border-slate-200">
                  <div className="text-[12px] text-slate-700">{test.name}</div>

                  <div className="flex justify-center gap-2">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => movePreTest(index, -1)}
                      className="text-slate-400 hover:text-slate-700 disabled:opacity-30"
                    >
                      <ArrowUp size={16} />
                    </button>

                    <button
                      type="button"
                      disabled={index === preTests.length - 1}
                      onClick={() => movePreTest(index, 1)}
                      className="text-slate-400 hover:text-slate-700 disabled:opacity-30"
                    >
                      <ArrowDown size={16} />
                    </button>
                  </div>

                  <div className="flex justify-center">
                    <button
                      type="button"
                      onClick={() => deletePreTest(test.id)}
                      className="text-red-500 hover:text-red-600"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </FlyoutPanel>
  );
}
export default PreTestForm;
