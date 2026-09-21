import { toast } from "react-toastify";
import { useAppDispatch, useAppSelector } from "@store/hooks";
import {
    fetchTest,
    deleteTest,
    selectTestPagination,
    selectTestPage,
    selectTestLoading,
    selectTestDeleting,
    selectTestSelectedRowIds,
    selectTestRows,
} from "../data/test.slice";
import * as testActions from "../data/test.slice";

export const useTestModule = ({ filterState }) => {
    const dispatch = useAppDispatch();

    const selectedRowIds = useAppSelector(selectTestSelectedRowIds);
    const pagination = useAppSelector(selectTestPagination);
    const loading = useAppSelector(selectTestLoading);
    const deleting = useAppSelector(selectTestDeleting);
    const page = useAppSelector(selectTestPage);
    const testList = useAppSelector(selectTestRows);

    const getTestList = async () => {
        const action = await dispatch(fetchTest({ filterState, page }));

        if (fetchTest.rejected.match(action)) {
            toast.error(action.payload || "Error while fetching test");
        }
    };

    const handlePageChange = (pageNumber) => {
        dispatch(testActions.setTestPage(pageNumber));
    }

    const handleToggleRow = (rowId, checked) => {
        const currentSelectedRowIds = Array.isArray(selectedRowIds) ? selectedRowIds : [];
        const nextSelectedRowIds = checked
            ? [...new Set([...currentSelectedRowIds, rowId])]
            : currentSelectedRowIds.filter((item) => item !== rowId);
        dispatch(testActions.setTestSelection(nextSelectedRowIds));
    };

    const handleToggleAllRows = (checked) => {
        if (!checked) {
            dispatch(testActions.clearTestSelection());
            return;
        }

        dispatch(testActions.setTestSelection(
            testList.map((row) => row?._id ?? row?.id ?? row?.lab_test_id).filter(Boolean)
        ))
    };

    const handleDeleteSelected = async () => {
        if (!selectedRowIds.length) {
            toast.error("Please select at least one test to delete.");
            return;
        }
        const action = await dispatch(deleteTest(selectedRowIds));

        if (deleteTest.fulfilled.match(action)) {
            toast.success(action.payload.message);
            await getTestList();
        }
        if (deleteTest.rejected.match(action)) {
            toast.error(action.payload);
        }
    };

    const handleDeleteRow = async (row) => {
        const rowId = row?._id ?? row?.id ?? row?.lab_test_id;
        if (!rowId) { toast.error("Test id not found."); return; }
        const action = await dispatch(deleteTest([rowId]));

        if (deleteTest.fulfilled.match(action)) {
            toast.success(action.payload.message);
            await getTestList();
        }
        if (deleteTest.rejected.match(action)) {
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
        getTestList,
        handleToggleRow,
        handleToggleAllRows,
        handleDeleteSelected,
        handleDeleteRow,
    }
}
