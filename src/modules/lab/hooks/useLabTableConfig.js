import { toast } from "react-toastify";
import { useMemo, useState, useEffect } from "react";
import { defaultSortConfig } from "@utils/sorting";
import {
    getDefinitions,
    buildFilterFieldsFromStructure,
    buildTableColumnsFromStructure,
} from "@utils/moduleStructure";
import {
    labFallbackColumns,
    labModuleSchema,
} from "../data/labmodule.schema";

export const useLabTableConfig = ({ resolvedMenuID, filterState }) => {
    const [fields, setFields] = useState([]);

    const sortConfig = {
        key: filterState.order_by || defaultSortConfig.key,
        direction: String(
            filterState.order || defaultSortConfig.direction
        ).toLowerCase(),
    };

    const columnOptions = {
        skipFields: labModuleSchema.skipFields,
        columnMappings: labModuleSchema.columnMappings,
        tableCellConfig: labModuleSchema.tableCellConfig,
        filterFieldOptions: labModuleSchema.filterFieldOptions,
    };

    const resolvedColumns = useMemo(
        () =>
            buildTableColumnsFromStructure(
                fields,
                labFallbackColumns,
                columnOptions
            ),
        [fields]
    );

    const defaultVisibleColumnKeys = useMemo(
        () => labFallbackColumns.map((column) => column.key),
        []
    );

    const resolvedFilterFields = useMemo(
        () =>
            buildFilterFieldsFromStructure(
                fields,
                labModuleSchema.defaultColumns.map((key) => ({
                    label:
                        labFallbackColumns.find(
                            (column) => column.key === key
                        )?.label || key,
                    value: key,
                    type: "text",
                })),
                columnOptions
            ),
        [fields]
    );

    const getColumnList = async () => {
        const res = await getDefinitions(resolvedMenuID);

        if (res.success) {
            setFields(res.data || []);
            return;
        }

        toast.error(
            res?.message || "Error while fetching model fields"
        );
    };

    useEffect(() => {
        getColumnList();
    }, [resolvedMenuID]);

    return {
        sortConfig,
        resolvedColumns,
        defaultVisibleColumnKeys,
        resolvedFilterFields,
    };
};