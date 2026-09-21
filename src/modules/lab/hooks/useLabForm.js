import { toast } from "react-toastify";
import { useEffect, useState } from "react";
import { getlabIdentifier, normalizelabData, generateCredentials } from "../utils/lab.utils";
import { getLabDetails, saveLab } from "../data/lab.service";
import { labModuleSchema } from "../data/labmodule.schema";

export const useLabForm = ({ isOpen, onClose, onAfterSave, selectedLab }) => {
    const [loading, setLoading] = useState(false);
    const [fetchingLab, setFetchingLab] = useState(false);
    const [formData, setFormData] = useState(labModuleSchema.form.initialValues);
    const [errors, setErrors] = useState({});
    const mode = selectedLab ? "edit" : "create";
    const labID = getlabIdentifier(selectedLab);

    useEffect(() => {
        const fetchlabDetails = async () => {
            if (!isOpen || !labID) { return; }
            try {
                setFetchingLab(true);
                const res = await getLabDetails(labID)
                const labData = res?.data;
                setFormData(normalizelabData(labData));
            } catch (error) {
                toast.error("Unable to fetch lab details");
                setFormData(normalizelabData(selectedLab));
            } finally {
                setFetchingLab(false);
            }
        };
        // EDIT MODE
        if (selectedLab && isOpen) { fetchlabDetails(); return; }
        // CREATE MODE
        setFormData(labModuleSchema.form.initialValues);
    }, [selectedLab, isOpen, labID]);

    const handleClose = () => {
        setFormData(labModuleSchema.form.initialValues);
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
        const result = labModuleSchema.validationSchema.safeParse(formData);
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
            const res = await saveLab({ mode, labID, formData });
            if (res.success) {
                toast.success(
                    res?.message ||
                    `lab ${mode === "create" ? "created" : "updated"} successfully`
                );
                setFormData(labModuleSchema.form.initialValues);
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
        fetchingLab,
        formData,
        errors,
        handleClose,
        handleChange,
        handleSave,
    }
}
