import { configureStore } from '@reduxjs/toolkit'
import moduleFiltersReducer from './moduleFiltersSlice'
import usersReducer from '@modules/users/data/users.slice'
import categoriesReducer from '@modules/category/data/categories.slice'
import companyMasterReducer from '@modules/company-master/data/companyMaster.slice'
import menuMasterReducer from '@modules/menu-master/data/menuMaster.slice'
import userroleReducer from '@modules/user-role/data/userrole.slice'

import productsReducer from '@modules/products/data/products.slice'
import dealerMasterReducer from '@modules/dealer/data/dealer.slice'
import myTeamReducer from '@modules/myTeams/data/myTeams.slice'
import orderBookingReducer from '@modules/orders/booking/data/booking.slice'
import orderConfirmationReducer from '@modules/orders/confirmation/data/confirmation.slice'
import orderPackingReducer from '@modules/orders/packing/data/packing.slice'
import invoiceReducer from '@modules/orders/invoice/data/invoice.slice'
import cartReducer from '@modules/cart/data/cart.slice'

export const store = configureStore({
  reducer: {
    moduleFilters: moduleFiltersReducer,
    users: usersReducer,
    categories: categoriesReducer,
    companyMaster: companyMasterReducer,
    menuMaster: menuMasterReducer,
    userrole: userroleReducer,
    products: productsReducer,
    dealers: dealerMasterReducer,
    myTeam: myTeamReducer,
    orderBooking: orderBookingReducer,
    orderConfirmation: orderConfirmationReducer,
    orderPacking: orderPackingReducer,
    invoice: invoiceReducer,
    cart: cartReducer,
  }
})

export default store
