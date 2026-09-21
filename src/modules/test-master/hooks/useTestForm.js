import { toast } from "react-toastify";
import { useEffect, useState } from "react";
import { getTestIdentifier, normalizeTestData, generateCredentials } from "../utils/test.utils";
import { getTestDetails, saveTest } from "../data/test.service";
import { testModuleSchema } from "../data/module.schema";

export const useTestForm = ({ isOpen, onClose, onAfterSave, selectedTest }) => {
    const [loading, setLoading] = useState(false);
    const [fetchingTest, setFetchingTest] = useState(false);
    const [formData, setFormData] = useState(testModuleSchema.form.initialValues);
    const [errors, setErrors] = useState({});
    const mode = selectedTest ? "edit" : "create";
    const lab_test_id = getTestIdentifier(selectedTest);

    useEffect(() => {
        const fetchTestDetails = async () => {
            if (!isOpen || !lab_test_id) { return; }
            try {
                setFetchingTest(true);
                const res = await getTestDetails(lab_test_id)
                const testData = res?.data;
                setFormData(normalizeTestData(testData));
            } catch (error) {
                toast.error("Unable to fetch test details");
                setFormData(normalizeTestData(selectedTest));
            } finally {
                setFetchingTest(false);
            }
        };
        // EDIT MODE
        if (selectedTest && isOpen) { fetchTestDetails(); return; }
        // CREATE MODE
        setFormData(testModuleSchema.form.initialValues);
    }, [selectedTest, isOpen, lab_test_id]);

    const handleClose = () => {
        setFormData(testModuleSchema.form.initialValues);
        setErrors({});
        onClose();
    }
    const handleChange = (event) => {
        const { name, value } = event.target;
        let nextData = {
            ...formData,
            [name]: value,
        };

        if ((name === "name" || name === "dateOfBirth") && nextData.name && nextData.dateOfBirth) {
            const credentials = generateCredentials(nextData.name, nextData.dateOfBirth);
            nextData = {
                ...nextData,
                ...credentials,
            };
        }

        setFormData(nextData);
    };
    const handleSave = async () => {
        const result = testModuleSchema.validationSchema.safeParse(formData);
        if (result.success == false) {
            const newErrors = {};
            result.error.issues.forEach((item) => {
                newErrors[item.path[0]] = item.message;
            });
            setErrors(newErrors);
            return;
        }
        try {
            setErrors({});
            setLoading(true);
            const res = await saveTest({ mode, lab_test_id, formData });
            if (res.success) {
                toast.success(
                    res?.message ||
                    `Test ${mode === "create" ? "created" : "updated"} successfully`
                );
                setFormData(testModuleSchema.form.initialValues);
                onClose();
                onAfterSave?.();
                return;
            }
            toast.error(res?.message || "Something went wrong");
        } catch (error) {
            toast.error(error.message || "Server error");
        } finally {
            setLoading(false);
        }
    };

    return {
        loading,
        fetchingTest,
        formData,
        errors,
        handleClose,
        handleChange,
        handleSave,
    }
}
