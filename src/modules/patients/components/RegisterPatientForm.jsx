import { X } from "lucide-react";
import DynamicModuleForm from "@components/ui/DynamicModuleForm";
// import ActionButton from "@components/ui/ActionButton";
import Spinner from "@components/ui/Spinner";
import { useRegisterPatientForm } from "../hooks/useRegisterPatientForm";
import { patientsModuleSchema } from "../data/module.schema";

function RegisterPatientForm({ isOpen, onClose, selectedPatient, onAfterSave, menu_id }) {
  
  const {
    loading,
    fetchingPatient,
    formData,
    errors,
    handleClose,
    handleChange,
    handleSave,
  } = useRegisterPatientForm({ isOpen, onClose, selectedPatient, onAfterSave });

  return (
      <div className="flyout-form-shell px-4 py-3">
        <div className="ws-main-container">
          <DynamicModuleForm
            sections={patientsModuleSchema.form.sections}
            values={formData}
            onChange={handleChange}
            errors={errors}
            menuId={menu_id}
          />
        </div>
      </div>
  );
}

export default RegisterPatientForm;
