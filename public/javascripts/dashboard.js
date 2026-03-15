(function () {
  const state = {
    categories: [],
    products: []
  };

  const els = {
    originText: document.getElementById('originText'),
    noticeBox: document.getElementById('noticeBox'),
    refreshAllBtn: document.getElementById('refreshAllBtn'),
    reloadCategoriesBtn: document.getElementById('reloadCategoriesBtn'),
    reloadProductsBtn: document.getElementById('reloadProductsBtn'),
    categoryForm: document.getElementById('categoryForm'),
    categoryId: document.getElementById('categoryId'),
    categoryName: document.getElementById('categoryName'),
    categoryDescription: document.getElementById('categoryDescription'),
    categoryImage: document.getElementById('categoryImage'),
    clearCategoryBtn: document.getElementById('clearCategoryBtn'),
    categoriesBody: document.getElementById('categoriesBody'),
    productForm: document.getElementById('productForm'),
    productId: document.getElementById('productId'),
    productTitle: document.getElementById('productTitle'),
    productPrice: document.getElementById('productPrice'),
    productCategory: document.getElementById('productCategory'),
    productDescription: document.getElementById('productDescription'),
    productImages: document.getElementById('productImages'),
    clearProductBtn: document.getElementById('clearProductBtn'),
    productsBody: document.getElementById('productsBody'),
    statusService: document.getElementById('statusService'),
    statusCategories: document.getElementById('statusCategories'),
    statusProducts: document.getElementById('statusProducts')
  };

  function showNotice(message, type) {
    els.noticeBox.textContent = message;
    els.noticeBox.style.borderColor = type === 'error' ? '#9f3636' : '#46705b';
    els.noticeBox.style.background = type === 'error' ? 'rgba(185, 28, 28, 0.2)' : 'rgba(59, 130, 93, 0.12)';
  }

  async function apiRequest(url, method, data) {
    const options = {};
    if (method) {
      options.method = method;
    }
    if (data !== undefined) {
      options.headers = { 'Content-Type': 'application/json' };
      options.body = JSON.stringify(data);
    }

    const response = await fetch(url, options);
    const text = await response.text();
    let payload = null;

    if (text) {
      try {
        payload = JSON.parse(text);
      } catch (error) {
        payload = text;
      }
    }

    if (!response.ok) {
      const message =
        payload && typeof payload === 'object' && payload.message
          ? payload.message
          : `${response.status} ${response.statusText}`;
      throw new Error(message);
    }

    return payload;
  }

  function setStatusCard(card, ok, text, meta) {
    card.classList.remove('is-ok', 'is-error');
    card.classList.add(ok ? 'is-ok' : 'is-error');
    card.querySelector('.status-text').textContent = text;
    card.querySelector('.status-meta').textContent = meta;
  }

  async function checkEndpoint(card, label, url, readMeta) {
    const start = performance.now();
    try {
      const data = await apiRequest(url);
      const latency = Math.round(performance.now() - start);
      const extra = readMeta(data);
      setStatusCard(card, true, 'Online', `${label}: ${extra} | ${latency}ms`);
    } catch (error) {
      const latency = Math.round(performance.now() - start);
      setStatusCard(card, false, 'Error', `${error.message} | ${latency}ms`);
    }
  }

  async function refreshStatuses() {
    await Promise.all([
      checkEndpoint(els.statusService, 'status', '/api/v1/status', function (data) {
        return data.status;
      }),
      checkEndpoint(els.statusCategories, 'items', '/api/v1/categories', function (data) {
        return `${data.length} rows`;
      }),
      checkEndpoint(els.statusProducts, 'items', '/api/v1/products', function (data) {
        return `${data.length} rows`;
      })
    ]);
  }

  function clearCategoryForm() {
    els.categoryId.value = '';
    els.categoryForm.reset();
  }

  function clearProductForm() {
    els.productId.value = '';
    els.productForm.reset();
  }

  function categoryNameById(id) {
    const found = state.categories.find(function (item) {
      return String(item.id) === String(id);
    });
    return found ? found.name : 'Unknown';
  }

  function renderCategoryOptions() {
    const options = ['<option value="">-- Chon category --</option>'];
    state.categories.forEach(function (item) {
      options.push(`<option value="${item.id}">${item.name}</option>`);
    });
    els.productCategory.innerHTML = options.join('');
  }

  function renderCategories() {
    if (state.categories.length === 0) {
      els.categoriesBody.innerHTML =
        '<tr><td colspan="4">Chua co category. Tao category dau tien de bat dau.</td></tr>';
      return;
    }

    els.categoriesBody.innerHTML = state.categories
      .map(function (item) {
        return `
          <tr>
            <td>${item.id}</td>
            <td>${item.name}</td>
            <td>${item.slug}</td>
            <td>
              <div class="row-actions">
                <button class="btn btn-warn" data-action="edit-category" data-id="${item.id}" type="button">Edit</button>
                <button class="btn btn-danger" data-action="delete-category" data-id="${item.id}" type="button">Delete</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  function renderProducts() {
    if (state.products.length === 0) {
      els.productsBody.innerHTML =
        '<tr><td colspan="5">Chua co product. Tao product de thay du lieu.</td></tr>';
      return;
    }

    els.productsBody.innerHTML = state.products
      .map(function (item) {
        return `
          <tr>
            <td>${item.id}</td>
            <td>${item.title}</td>
            <td>${Number(item.price).toLocaleString('vi-VN')}</td>
            <td>${categoryNameById(item.category)}</td>
            <td>
              <div class="row-actions">
                <button class="btn btn-warn" data-action="edit-product" data-id="${item.id}" type="button">Edit</button>
                <button class="btn btn-danger" data-action="delete-product" data-id="${item.id}" type="button">Delete</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  async function loadCategories() {
    state.categories = await apiRequest('/api/v1/categories');
    renderCategoryOptions();
    renderCategories();
  }

  async function loadProducts() {
    state.products = await apiRequest('/api/v1/products');
    renderProducts();
  }

  async function refreshAllData() {
    await Promise.all([loadCategories(), loadProducts()]);
    await refreshStatuses();
  }

  function getCategoryById(id) {
    return state.categories.find(function (item) {
      return String(item.id) === String(id);
    });
  }

  function getProductById(id) {
    return state.products.find(function (item) {
      return String(item.id) === String(id);
    });
  }

  async function onCategorySubmit(event) {
    event.preventDefault();
    const id = els.categoryId.value.trim();
    const payload = {
      name: els.categoryName.value.trim(),
      description: els.categoryDescription.value.trim(),
      image: els.categoryImage.value.trim()
    };

    try {
      if (id) {
        await apiRequest(`/api/v1/categories/${id}`, 'PUT', payload);
        showNotice(`Category #${id} da duoc cap nhat.`, 'ok');
      } else {
        await apiRequest('/api/v1/categories', 'POST', payload);
        showNotice('Da tao category moi thanh cong.', 'ok');
      }
      clearCategoryForm();
      await refreshAllData();
    } catch (error) {
      showNotice(error.message, 'error');
    }
  }

  async function onProductSubmit(event) {
    event.preventDefault();
    const id = els.productId.value.trim();
    const images = els.productImages.value
      .split(',')
      .map(function (item) {
        return item.trim();
      })
      .filter(Boolean);

    const payload = {
      title: els.productTitle.value.trim(),
      price: Number(els.productPrice.value || 0),
      description: els.productDescription.value.trim(),
      images: images.length > 0 ? images : ['https://i.imgur.com/ZANVnHE.jpeg'],
      category: els.productCategory.value
    };

    try {
      if (id) {
        await apiRequest(`/api/v1/products/${id}`, 'PUT', payload);
        showNotice(`Product #${id} da duoc cap nhat.`, 'ok');
      } else {
        await apiRequest('/api/v1/products', 'POST', payload);
        showNotice('Da tao product moi thanh cong.', 'ok');
      }
      clearProductForm();
      await refreshAllData();
    } catch (error) {
      showNotice(error.message, 'error');
    }
  }

  async function onCategoryAction(event) {
    const button = event.target.closest('button');
    if (!button) {
      return;
    }

    const action = button.dataset.action;
    const id = button.dataset.id;
    const target = getCategoryById(id);
    if (!target) {
      return;
    }

    if (action === 'edit-category') {
      els.categoryId.value = target.id;
      els.categoryName.value = target.name || '';
      els.categoryDescription.value = target.description || '';
      els.categoryImage.value = target.image || '';
      showNotice(`Dang sua category #${target.id}.`, 'ok');
      return;
    }

    if (action === 'delete-category') {
      if (!window.confirm(`Xoa category #${target.id}?`)) {
        return;
      }
      try {
        await apiRequest(`/api/v1/categories/${target.id}`, 'DELETE');
        showNotice(`Da xoa category #${target.id}.`, 'ok');
        await refreshAllData();
      } catch (error) {
        showNotice(error.message, 'error');
      }
    }
  }

  async function onProductAction(event) {
    const button = event.target.closest('button');
    if (!button) {
      return;
    }

    const action = button.dataset.action;
    const id = button.dataset.id;
    const target = getProductById(id);
    if (!target) {
      return;
    }

    if (action === 'edit-product') {
      els.productId.value = target.id;
      els.productTitle.value = target.title || '';
      els.productPrice.value = target.price || 0;
      els.productCategory.value = target.category || '';
      els.productDescription.value = target.description || '';
      els.productImages.value = Array.isArray(target.images) ? target.images.join(', ') : '';
      showNotice(`Dang sua product #${target.id}.`, 'ok');
      return;
    }

    if (action === 'delete-product') {
      if (!window.confirm(`Xoa product #${target.id}?`)) {
        return;
      }
      try {
        await apiRequest(`/api/v1/products/${target.id}`, 'DELETE');
        showNotice(`Da xoa product #${target.id}.`, 'ok');
        await refreshAllData();
      } catch (error) {
        showNotice(error.message, 'error');
      }
    }
  }

  async function bootstrap() {
    els.originText.textContent = window.location.origin;

    els.categoryForm.addEventListener('submit', onCategorySubmit);
    els.productForm.addEventListener('submit', onProductSubmit);
    els.categoriesBody.addEventListener('click', onCategoryAction);
    els.productsBody.addEventListener('click', onProductAction);

    els.clearCategoryBtn.addEventListener('click', clearCategoryForm);
    els.clearProductBtn.addEventListener('click', clearProductForm);

    els.refreshAllBtn.addEventListener('click', async function () {
      try {
        await refreshAllData();
        showNotice('Da lam moi category, product va API status.', 'ok');
      } catch (error) {
        showNotice(error.message, 'error');
      }
    });

    els.reloadCategoriesBtn.addEventListener('click', async function () {
      try {
        await loadCategories();
        await refreshStatuses();
        showNotice('Da reload category list.', 'ok');
      } catch (error) {
        showNotice(error.message, 'error');
      }
    });

    els.reloadProductsBtn.addEventListener('click', async function () {
      try {
        await loadProducts();
        await refreshStatuses();
        showNotice('Da reload product list.', 'ok');
      } catch (error) {
        showNotice(error.message, 'error');
      }
    });

    try {
      await refreshAllData();
      showNotice('Dashboard san sang. Ban co the quan ly category va product ngay.', 'ok');
    } catch (error) {
      showNotice(error.message, 'error');
    }

    window.setInterval(refreshStatuses, 15000);
  }

  bootstrap();
})();
