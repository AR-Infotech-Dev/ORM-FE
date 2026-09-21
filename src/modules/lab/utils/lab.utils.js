import { labModuleSchema } from "../data/labmodule.schema";

export function buildJoinedOptions(joinConfig, selectedValue, selectedLabel) {
  const configuredOptions = (joinConfig?.options || []).map((option) => ({
    value: option.value ?? option[joinConfig.primaryKey],
    label: option.label ?? option[joinConfig.labelKey],
  }));

  if (selectedValue && !configuredOptions.some((option) => String(option.value) === String(selectedValue))) {
    return [
      ...configuredOptions,
      {
        value: selectedValue,
        label: selectedLabel || selectedValue,
      },
    ];
  }

  return configuredOptions;
}
export function getSelectedLabel(field, value, selectedLab) {
  if (!value) {
    return "";
  }

  if (field.name === "roleID") {
    return selectedLab?.roleName || selectedLab?.role_name || selectedLab?.roleID || value;
  }

  if (field.name === "default_company") {
    return selectedLab?.company_name || selectedLab?.default_company_name || selectedLab?.default_company || value;
  }

  return value;
}
export function getlabIdentifier(lab = {}) {
  return lab?.adminID;
}
export function normalizelabData(selectedLab = {}) {
  return {
    ...labModuleSchema.form.initialValues,
    ...selectedLab,
    labName: selectedLab?.labName || selectedLab?.lab_name || "",
    contactNo: selectedLab?.contactNo || selectedLab?.contactno || "",
    whatsappNo: selectedLab?.whatsappNo || selectedLab?.whatsappno || "",
    // dateOfBirth: selectedLab?.dateOfBirth || selectedLab?.dateofbirth || "",
    roleID: selectedLab?.roleID || selectedLab?.roleid || selectedLab?.roleId || "",
    default_company: selectedLab?.default_company || selectedLab?.company_id || "",
    is_approver: selectedLab?.is_approver || "no",
    time_zone: selectedLab?.time_zone || "Asia/Kolkata",
    google_location: selectedLab?.google_location || "",
    address: selectedLab?.address || "",
    status: selectedLab?.status || "active",
    dateOfBirth: selectedLab?.dateOfBirth
      ? new Date(selectedLab.dateOfBirth).toISOString().split("T")[0]
      : "",
  };
}
export const generateCredentials = (name, birthDate) => {
  const cleanName = name.trim().toLowerCase().replace(/\s+/g, "");

  const dob = new Date(birthDate);
  const day = String(dob.getDate()).padStart(2, "0");
  const month = String(dob.getMonth() + 1).padStart(2, "0");
  const year = dob.getFullYear();
  const labname = cleanName.split("_")[0] + "@" + year;
  const password = cleanName.charAt(0).toUpperCase() + day + month + "@" + String(year).slice(-2);

  return {
    labName: labname,
    password: password,
  };
};
