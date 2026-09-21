import { testModuleSchema } from "../data/module.schema";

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
export function getSelectedLabel(field, value, selectedTest) {
  if (!value) {
    return "";
  }

  if (field.name === "roleID") {
    return selectedTest?.roleName || selectedTest?.role_name || selectedTest?.roleID || value;
  }

  if (field.name === "default_company") {
    return selectedTest?.company_name || selectedTest?.default_company_name || selectedTest?.default_company || value;
  }

  return value;
}
export function getTestIdentifier(test = {}) {
  return test?.lab_test_id
}
export function normalizeTestData(selectedTest = {}) {
  return {
    ...testModuleSchema.form.initialValues,
    ...selectedTest,
    testName: selectedTest?.testName || selectedTest?.test_name || "",
    contactNo: selectedTest?.contactNo || selectedTest?.contactno || "",
    whatsappNo: selectedTest?.whatsappNo || selectedTest?.whatsappno || "",
    // dateOfBirth: selectedTest?.dateOfBirth || selectedTest?.dateofbirth || "",
    roleID: selectedTest?.roleID || selectedTest?.roleid || selectedTest?.roleId || "",
    default_company: selectedTest?.default_company || selectedTest?.company_id || "",
    is_approver: selectedTest?.is_approver || "no",
    time_zone: selectedTest?.time_zone || "Asia/Kolkata",
    google_location: selectedTest?.google_location || "",
    address: selectedTest?.address || "",
    status: selectedTest?.status || "active",
    dateOfBirth: selectedTest?.dateOfBirth
      ? new Date(selectedTest.dateOfBirth).toISOString().split("T")[0]
      : "",
  };
}
export const generateCredentials = (name, birthDate) => {
  const cleanName = name.trim().toLowerCase().replace(/\s+/g, "");

  const dob = new Date(birthDate);
  const day = String(dob.getDate()).padStart(2, "0");
  const month = String(dob.getMonth() + 1).padStart(2, "0");
  const year = dob.getFullYear();
  const testname = cleanName.split("_")[0] + "@" + year;
  const password = cleanName.charAt(0).toUpperCase() + day + month + "@" + String(year).slice(-2);

  return {
    testName: testname,
    password: password,
  };
};
