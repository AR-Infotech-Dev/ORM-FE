import { X } from "lucide-react";
import DynamicModuleForm from "@components/ui/DynamicModuleForm";
import ActionButton from "@components/ui/ActionButton";
import FlyoutPanel from "@components/ui/FlyoutPanel";
import Spinner from "@components/ui/Spinner";
import { useLabForm } from "../hooks/useLabForm";
import { labModuleSchema } from "../data/labmodule.schema";

function LabForm({ isOpen, onClose, selectedLab, onAfterSave, menu_id }) {


  const {
    loading,
    fetchingLab,
    formData,
    errors,
    handleClose,
    handleChange,
    handleSave,
  } = useLabForm({ isOpen, onClose, selectedLab, onAfterSave });


  return (
    <FlyoutPanel
      isOpen={isOpen}
      loading={fetchingLab}
      onClose={handleClose}
      title={selectedLab ? "Edit Lab" : "Create Lab"}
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
          {loading || fetchingLab ? <Spinner /> : null} Save
        </ActionButton>
      }
    >
      <div className="flyout-form-shell px-4 py-3">
        <div className="ws-main-container">
          
            <DynamicModuleForm
              sections={labModuleSchema.form.sections}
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

export default LabForm;
