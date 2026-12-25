import { useUserGroups } from "./useUserGroups";
import { useAuth } from "@/auth/components/AuthProvider";
import { toast } from "react-toastify";
import { useEffect, useState } from "react";
import { getUserIdentifier, normalizeUserData, generateCredentials } from "../utils/users.utils";
import { getUserDetails, saveUser } from "../data/users.service";
import { usersModuleSchema } from "../data/module.schema";

export const useUserForm = ({ isOpen, onClose, onAfterSave, selectedUser }) => {
    const { loggedInUser } = useAuth();
    const companyId = loggedInUser?.company_id || null;
    const [loading, setLoading] = useState(false);
    const [fetchingUser, setFetchingUser] = useState(false);
    const [formData, setFormData] = useState(usersModuleSchema.form.initialValues);
    const [errors, setErrors] = useState({});
    const mode = selectedUser ? "edit" : "create";
    const userID = getUserIdentifier(selectedUser);
    const mapping = useUserGroups(formData, userID, setFormData);

    useEffect(() => {
        const fetchUserDetails = async () => {
            if (!isOpen || !userID) { return; }
            try {
                setFetchingUser(true);
                const res = await getUserDetails(userID)
                const userData = res?.data;
                setFormData(normalizeUserData(userData));
            } catch (error) {
                toast.error("Unable to fetch user details");
                setFormData(normalizeUserData(selectedUser));
            } finally {
                setFetchingUser(false);
            }
        };
        // EDIT MODE
        if (selectedUser && isOpen) { fetchUserDetails(); return; }
        setFormData({ ...usersModuleSchema.form.initialValues, company_id: companyId });
    }, [selectedUser, isOpen, userID, companyId]);

    const handleClose = () => {
        setFormData(usersModuleSchema.form.initialValues);
        setErrors({});
        onClose();
    }
    const handleChange = (event) => {
        const { name, value } = event.target;
        let nextData = {
            ...formData,
            [name]: value,
        };

        if (name === "company_id") nextData.reporting_to = null;
        if (["roleID", "company_id"].includes(name)) nextData.tally_group = "";
        if (name === "reporting_to" && !value) nextData.reporting_to = null;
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
        if (mapping.enabled && formData.tally_group && formData.status !== "active") {
            toast.error("Activate this user or remove the selected Tally groups.");
            return;
        }
        const result = usersModuleSchema.validationSchema.safeParse(formData);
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
            const payload = { ...formData };
            if (mapping.enabled) {
                payload.tally_group = String(formData.tally_group || "").split(",").filter(Boolean).map(Number);
            } else delete payload.tally_group;
            const res = await saveUser({ mode, userID, formData: payload });
            if (res.success) {
                toast.success(
                    res?.message ||
                    `User ${mode === "create" ? "created" : "updated"} successfully`
                );
                setFormData(usersModuleSchema.form.initialValues);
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
        mapping,
        loading,
        fetchingUser,
        formData,
        errors: mapping.enabled && formData.tally_group && formData.status !== "active"
            ? { ...errors, tally_group: "Set Status to Active to save the selected groups." }
            : errors,
        handleClose,
        handleChange,
        handleSave,
    }
}
