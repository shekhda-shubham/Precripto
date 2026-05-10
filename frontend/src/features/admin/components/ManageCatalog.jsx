import React, { useMemo, useState } from "react";
import {
  Box,
  Button,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import {
  addBrandAsync,
  deleteBrandByIdAsync,
  selectBrands,
  updateBrandByIdAsync,
} from "../../brands/BrandSlice";
import {
  addCategoryAsync,
  deleteCategoryByIdAsync,
  selectCategories,
  updateCategoryByIdAsync,
} from "../../categories/CategoriesSlice";
import { toast } from "react-toastify";

const EditableTable = ({
  title,
  items,
  onCreate,
  onUpdate,
  onDelete,
  inputValue,
  setInputValue,
  editMap,
  setEditMap,
}) => {
  const sortedItems = useMemo(
    () => [...items].sort((a, b) => a.name.localeCompare(b.name)),
    [items]
  );

  return (
    <Paper sx={{ p: 2, borderRadius: 2 }}>
      <Stack spacing={2}>
        <Typography variant="h6">{title}</Typography>

        <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
          <TextField
            size="small"
            fullWidth
            label={`Add ${title.slice(0, -1)}`}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />
          <Button
            variant="contained"
            onClick={() => onCreate(inputValue)}
            sx={{ minWidth: 120 }}
          >
            Add
          </Button>
        </Stack>

        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ width: "70%" }}>Name</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {sortedItems.map((item) => (
                <TableRow key={item._id}>
                  <TableCell>
                    <TextField
                      size="small"
                      fullWidth
                      value={editMap[item._id] ?? item.name}
                      onChange={(e) =>
                        setEditMap((prev) => ({ ...prev, [item._id]: e.target.value }))
                      }
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Stack direction="row" justifyContent="flex-end" spacing={1}>
                      <Button
                        variant="outlined"
                        onClick={() => onUpdate(item._id, editMap[item._id] ?? item.name)}
                      >
                        Edit
                      </Button>
                      <Button color="error" variant="outlined" onClick={() => onDelete(item._id)}>
                        Delete
                      </Button>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
              {sortedItems.length === 0 && (
                <TableRow>
                  <TableCell colSpan={2}>
                    <Typography color="text.secondary">No records found.</Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Stack>
    </Paper>
  );
};

export const ManageCatalog = () => {
  const dispatch = useDispatch();
  const brands = useSelector(selectBrands);
  const categories = useSelector(selectCategories);

  const [newBrand, setNewBrand] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [brandEditMap, setBrandEditMap] = useState({});
  const [categoryEditMap, setCategoryEditMap] = useState({});

  const createBrand = async (name) => {
    const value = name.trim();
    if (!value) return toast.error("Brand name is required");
    try {
      await dispatch(addBrandAsync({ name: value })).unwrap();
      setNewBrand("");
      toast.success("Brand added");
    } catch (error) {
      toast.error(error?.message || "Unable to add brand");
    }
  };

  const updateBrand = async (id, name) => {
    const value = name.trim();
    if (!value) return toast.error("Brand name is required");
    try {
      await dispatch(updateBrandByIdAsync({ id, name: value })).unwrap();
      toast.success("Brand updated");
    } catch (error) {
      toast.error(error?.message || "Unable to update brand");
    }
  };

  const deleteBrand = async (id) => {
    try {
      await dispatch(deleteBrandByIdAsync(id)).unwrap();
      toast.success("Brand deleted");
    } catch (error) {
      toast.error(error?.message || "Unable to delete brand");
    }
  };

  const createCategory = async (name) => {
    const value = name.trim();
    if (!value) return toast.error("Category name is required");
    try {
      await dispatch(addCategoryAsync({ name: value })).unwrap();
      setNewCategory("");
      toast.success("Category added");
    } catch (error) {
      toast.error(error?.message || "Unable to add category");
    }
  };

  const updateCategory = async (id, name) => {
    const value = name.trim();
    if (!value) return toast.error("Category name is required");
    try {
      await dispatch(updateCategoryByIdAsync({ id, name: value })).unwrap();
      toast.success("Category updated");
    } catch (error) {
      toast.error(error?.message || "Unable to update category");
    }
  };

  const deleteCategory = async (id) => {
    try {
      await dispatch(deleteCategoryByIdAsync(id)).unwrap();
      toast.success("Category deleted");
    } catch (error) {
      toast.error(error?.message || "Unable to delete category");
    }
  };

  return (
    <Box p={{ xs: 1, md: 3 }}>
      <Stack spacing={3}>
        <Typography variant="h5" fontWeight={600}>
          Manage Brand and Category
        </Typography>
        <EditableTable
          title="Brands"
          items={brands}
          inputValue={newBrand}
          setInputValue={setNewBrand}
          onCreate={createBrand}
          onUpdate={updateBrand}
          onDelete={deleteBrand}
          editMap={brandEditMap}
          setEditMap={setBrandEditMap}
        />
        <EditableTable
          title="Categories"
          items={categories}
          inputValue={newCategory}
          setInputValue={setNewCategory}
          onCreate={createCategory}
          onUpdate={updateCategory}
          onDelete={deleteCategory}
          editMap={categoryEditMap}
          setEditMap={setCategoryEditMap}
        />
      </Stack>
    </Box>
  );
};
