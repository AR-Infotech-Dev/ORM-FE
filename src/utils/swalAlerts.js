import Swal from "sweetalert2";

export const Alert = async ({
    title = "Title",
    subtitle = '',
    icon = null,
    confirmButtonText = null,
    cancelButtonText = null,
    confirmButtonColor = null,
    cancelButtonColor = null,
} = {}) => {
    const result = await Swal.fire({
        title: title,
        text: subtitle,
        icon: icon || 'warning',
        showCancelButton: true,
        confirmButtonText: `${confirmButtonText || 'Confirm action'}`,
        confirmButtonColor: `${confirmButtonColor || '#008000'}`,
        cancelButtonText: `${cancelButtonText || 'Cancel'}`,
        cancelButtonColor: `${cancelButtonColor || '#FF0000'}`,
        focusCancel: true,
        reverseButtons: true,
    });
    return result.isConfirmed;
};
