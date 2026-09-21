import { toast } from "react-toastify";
import { useAppDispatch, useAppSelector } from "@store/hooks";
import {
    fetchlab,
    deletelab,
    selectlabPagination,
    selectlabPage,
    selectlabLoading,
    selectlabDeleting,
    selectlabSelectedRowIds,
    selectlabRows,
} from "../data/lab.slice";
import * as labActions from "../data/lab.slice";

export const useLabModule = ({ filterState }) => {
    const dispatch = useAppDispatch();

    const selectedRowIds = useAppSelector(selectlabSelectedRowIds);
    const pagination = useAppSelector(selectlabPagination);
    const loading = useAppSelector(selectlabLoading);
    const deleting = useAppSelector(selectlabDeleting);
    const page = useAppSelector(selectlabPage);
    const labList = useAppSelector(selectlabRows);

    const getLabList = async () => {
        const action = await dispatch(fetchlab({ filterState, page }));

        if (fetchlab.rejected.match(action)) {
            toast.error(action.payload || "Error while fetching lab");
        }
    };

    const handlePageChange = (pageNumber) => {
        dispatch(labActions.setlabPage(pageNumber));
    };

    const handleToggleRow = (rowId, checked) => {
        const currentSelectedRowIds = Array.isArray(selectedRowIds)
            ? selectedRowIds
            : [];

        const nextSelectedRowIds = checked
            ? [...new Set([...currentSelectedRowIds, rowId])]
            : currentSelectedRowIds.filter((item) => item !== rowId);

        dispatch(labActions.setlabSelection(nextSelectedRowIds));
    };

    const handleToggleAllRows = (checked) => {
        if (!checked) {
            dispatch(labActions.clearlabSelection());
            return;
        }

        dispatch(
            labActions.setlabSelection(
                labList
                    .map((row) => row?._id ?? row?.id ?? row?.labID)
                    .filter(Boolean)
            )
        );
    };

    const handleDeleteSelected = async () => {
        if (!selectedRowIds.length) {
            toast.error("Please select at least one lab to delete.");
            return;
        }

        const action = await dispatch(deletelab(selectedRowIds));

        if (deletelab.fulfilled.match(action)) {
            toast.success(action.payload.message);
            await getLabList();
        }

        if (deletelab.rejected.match(action)) {
            toast.error(action.payload);
        }
    };

    const handleDeleteRow = async (row) => {
        const rowId = row?._id ?? row?.id ?? row?.labID;

        if (!rowId) {
            toast.error("Lab ID not found.");
            return;
        }

        const action = await dispatch(deletelab([rowId]));

        if (deletelab.fulfilled.match(action)) {
            toast.success(action.payload.message);
            await getLabList();
        }

        if (deletelab.rejected.match(action)) {
            toast.error(action.payload);
        }
    };

    return {
        pagination,
        page,
        loading,
        deleting,
        selectedRowIds,
        handlePageChange,
        getLabList,
        handleToggleRow,
        handleToggleAllRows,
        handleDeleteSelected,
        handleDeleteRow,
    };
};