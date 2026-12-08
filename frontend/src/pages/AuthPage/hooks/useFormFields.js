import { useState } from "react";

export default function useFormFields(initialValues, clearError) {
    const [formData, setFormData] = useState(initialValues);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        clearError("");
    };

    return { formData, handleInputChange };
}
