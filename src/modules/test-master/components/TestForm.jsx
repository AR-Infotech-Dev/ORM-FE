import { X } from "lucide-react";
import DynamicModuleForm from "@components/ui/DynamicModuleForm";
import ActionButton from "@components/ui/ActionButton";
import FlyoutPanel from "@components/ui/FlyoutPanel";
import Spinner from "@components/ui/Spinner";
import { useTestForm } from "../hooks/useTestForm";
import { testModuleSchema } from "../data/module.schema";

function TestForm({ isOpen, onClose, selectedTest, onAfterSave, menu_id }) {


  const {
    loading,
    fetchingTest,
    formData,
    errors,
    handleClose,
    handleChange,
    handleSave,
  } = useTestForm({ isOpen, onClose, selectedTest, onAfterSave });


  return (
    <FlyoutPanel
      isOpen={isOpen}
      loading={fetchingTest}
      onClose={handleClose}
      title={selectedTest ? "Edit Test" : "Create Test"}
      panelClassName="!w-[640px] max-w-full"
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
          onClick={handleSave}
        >
          {loading || fetchingTest ? <Spinner /> : null} Save
        </ActionButton>
      }
    >
      <div className="flyout-form-shell px-4 py-3">
        <div className="ws-main-container">
          
            <DynamicModuleForm
              sections={testModuleSchema.form.sections}
              values={formData}
              onChange={handleChange}
              errors={errors}
              menuId={menu_id}
            />
          
        </div>
      </div>
    </FlyoutPanel>
  );
}

export default TestForm;
