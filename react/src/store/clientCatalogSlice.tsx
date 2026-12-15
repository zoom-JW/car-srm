import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { clientStoreProducts, ClientStoreItem } from "../data/mockClientCatalogData"

/**
 * Асинхронный thunk для загрузки каталога (имитация API-запроса).
 * Позже здесь будет вызов fetch('/api/catalog').
 */
export const fetchCatalogProducts = createAsyncThunk<ClientStoreItem[]>(
    "catalog/fetchProducts",
    async () => {
        await new Promise((resolve) => setTimeout(resolve, 250));
        return clientStoreProducts;
    }
);

export interface CartItem {
    item: ClientStoreItem;
    quantity: number;
}
interface CatalogState {
    products: ClientStoreItem[];
    selectedCarFilter: string;
    selectedCategory: string;
    searchQuery: string;
    cart: CartItem[];
    isCartOpen: boolean;
    loading: boolean;
    error: string | null;
}
const initialState: CatalogState = {
    products: clientStoreProducts,
    selectedCarFilter: 'ALL',
    selectedCategory: 'ALL',
    searchQuery: '',
    cart: [],
    isCartOpen: false,
    loading: false,
    error: null,
};
export const catalogSlice = createSlice({

    name: "catalog",
    initialState,
    reducers: {
        setCarFilter: (state, action: PayloadAction<string>) => {
            state.selectedCarFilter = action.payload

        },
        setCategory: (state, action: PayloadAction<string>) => {
            state.selectedCategory = action.payload

        },
        setSearchQuery: (state, action: PayloadAction<string>) => {
            state.searchQuery = action.payload;
        },
        addCart: (state, action: PayloadAction<ClientStoreItem>) => {
            const existingItem = state.cart.find(item => item.item.id === action.payload.id);
            if (existingItem) {
                existingItem.quantity++;
            } else {
                state.cart.push({ item: action.payload, quantity: 1 });
            }
        },
        decrementQuantity: (state, action: PayloadAction<string>) => {
            const existing = state.cart.find((ci) => ci.item.id === action.payload);
            if (existing) {
                if (existing.quantity > 1) {
                    existing.quantity -= 1;
                } else {
                    state.cart = state.cart.filter((ci) => ci.item.id !== action.payload);
                }
            }
        },
        removeFromCart: (state, action: PayloadAction<string>) => {
            state.cart = state.cart.filter((ci) => ci.item.id !== action.payload);
        },
        clearCart: (state) => {
            state.cart = [];
        },
        toggleCartModal: (state, action: PayloadAction<boolean | undefined>) => {
            state.isCartOpen = action.payload !== undefined ? action.payload : !state.isCartOpen;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchCatalogProducts.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchCatalogProducts.fulfilled, (state, action) => {
                state.loading = false;
                state.products = action.payload;
            })
            .addCase(fetchCatalogProducts.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Ошибка загрузки каталога';
            });
    },

})
export const {
    setCarFilter,
    setCategory,
    setSearchQuery,
    addCart,
    decrementQuantity,
    removeFromCart,
    clearCart,
    toggleCartModal
} = catalogSlice.actions;

export default catalogSlice.reducer