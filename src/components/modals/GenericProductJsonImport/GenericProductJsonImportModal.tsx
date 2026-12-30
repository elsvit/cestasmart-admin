import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Autocomplete,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';

import { CommonDialog } from '../CommonDialog';
import { GenericProductForm } from '~/components/modals';
import { AppDispatch, IReduxStore } from '~/store/store';
import { addGenericProductAction, updateGenericProductAction } from '~/store/genericProducts';
import { selectGenericCategories, selectGenericProducts } from '~/store/genericProducts/selectors';
import { IGenericProduct } from '~/types/IGenericProduct';
import { ProductFormData } from '../GenericProductForm/types';
import { toGenericProductPayload } from '../GenericProductForm/toGenericProductPayload';
import { enrichGenericProductWithAi } from '~/services/server';
import { applyGenericProductAiEnrichment } from '~/utils/applyGenericProductAiEnrichment';
import {
  GenericProductJsonResult,
  buildGenericProductRequestJson,
  candidateHasResultJson,
  listGenericProductResultJsonFiles,
  loadGenericProductResultJson,
  parseGenericProductResultJsonText,
  saveGenericProductRequestJson,
} from '~/utils/genericProductJsonFiles';
import {
  FlattenedGenericProductCandidate,
  buildGenericProductDraftFromCandidate,
  findGenericCategoryByName,
  findSellerProduct,
  loadGenericProductCandidates,
  readProcessedCandidateKeys,
  writeProcessedCandidateKeys,
} from '~/utils/genericProductCandidates';
import { ESeller } from '~/types/IProduct';

interface GenericProductJsonImportModalProps {
  open: boolean;
  onClose: () => void;
}

const findNextCandidateIndex = (
  candidates: FlattenedGenericProductCandidate[],
  startIndex: number,
  genericProductNames: Set<string>,
  processedKeys: Set<string>
): number => {
  for (let index = startIndex; index < candidates.length; index += 1) {
    const candidate = candidates[index];
    if (processedKeys.has(candidate.key)) {
      continue;
    }
    if (genericProductNames.has(candidate.name.trim().toLowerCase())) {
      continue;
    }
    return index;
  }
  return -1;
};

const findResumeCandidateIndex = (
  candidates: FlattenedGenericProductCandidate[],
  genericProductNames: Set<string>,
  processedKeys: Set<string>,
  resultFiles: string[],
): number => {
  let lastResultIndex = -1;
  for (let index = 0; index < candidates.length; index += 1) {
    if (candidateHasResultJson(candidates[index].name, resultFiles)) {
      lastResultIndex = index;
    }
  }

  if (lastResultIndex >= 0) {
    const lastCandidate = candidates[lastResultIndex];
    const lastIsSaved = genericProductNames.has(lastCandidate.name.trim().toLowerCase());
    const lastIsProcessed = processedKeys.has(lastCandidate.key);
    if (!lastIsSaved && !lastIsProcessed) {
      return lastResultIndex;
    }
    return findNextCandidateIndex(
      candidates,
      lastResultIndex + 1,
      genericProductNames,
      processedKeys,
    );
  }

  return findNextCandidateIndex(candidates, 0, genericProductNames, processedKeys);
};

export const GenericProductJsonImportModal: React.FC<GenericProductJsonImportModalProps> = ({
  open,
  onClose,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useTranslation();
  const productsState = useSelector((state: IReduxStore) => state.products);
  const genericCategories = useSelector(selectGenericCategories);
  const genericProducts = useSelector(selectGenericProducts);

  const [candidates, setCandidates] = useState<FlattenedGenericProductCandidate[]>([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [savedCurrent, setSavedCurrent] = useState(false);
  const [savedProductId, setSavedProductId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [jsonFileLoading, setJsonFileLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [processedKeys, setProcessedKeys] = useState<Set<string>>(new Set());
  const [formProduct, setFormProduct] = useState<IGenericProduct | undefined>();
  const [resultFileExists, setResultFileExists] = useState<boolean | null>(null);
  const [needResultFilePick, setNeedResultFilePick] = useState(false);
  const [jumpValue, setJumpValue] = useState('');
  const [pendingJumpIndex, setPendingJumpIndex] = useState<number | null>(null);
  const resultFileInputRef = useRef<HTMLInputElement | null>(null);
  const formFillRequestRef = useRef(0);

  const genericProductNames = useMemo(
    () => new Set(genericProducts.map(product => product.name.trim().toLowerCase())),
    [genericProducts]
  );

  const currentCandidate = currentIndex >= 0 ? candidates[currentIndex] : undefined;
  const currentCategory = currentCandidate
    ? findGenericCategoryByName(genericCategories, currentCandidate.categoryName)
    : undefined;

  const draftProduct = useMemo(() => {
    if (!currentCandidate) {
      return undefined;
    }
    return buildGenericProductDraftFromCandidate(currentCandidate, productsState);
  }, [currentCandidate, productsState]);

  const markProcessed = (candidate: FlattenedGenericProductCandidate) => {
    setProcessedKeys(prev => {
      const next = new Set(prev);
      next.add(candidate.key);
      writeProcessedCandidateKeys(next);
      return next;
    });
  };

  const goToIndex = (index: number) => {
    setCurrentIndex(index);
    setSavedCurrent(false);
    setSavedProductId(null);
    setConfirmOpen(false);
    setPendingJumpIndex(null);
    setJumpValue(index >= 0 ? String(index + 1) : '');
  };

  const requestJumpToIndex = (index: number) => {
    if (index < 0 || index >= candidates.length || index === currentIndex) {
      setJumpValue(currentIndex >= 0 ? String(currentIndex + 1) : '');
      return;
    }
    if (currentCandidate && !savedCurrent) {
      setPendingJumpIndex(index);
      setConfirmOpen(true);
      return;
    }
    goToIndex(index);
  };

  const handleJumpSubmit = () => {
    const parsed = Number(jumpValue);
    if (!Number.isInteger(parsed)) {
      setJumpValue(currentIndex >= 0 ? String(currentIndex + 1) : '');
      return;
    }
    requestJumpToIndex(parsed - 1);
  };

  const markCurrentProductChanged = () => {
    if (savedProductId) {
      setSavedCurrent(false);
    }
  };

  const goToNextCandidate = (fromIndex: number, keys: Set<string>) => {
    const nextIndex = findNextCandidateIndex(
      candidates,
      fromIndex,
      genericProductNames,
      keys
    );
    if (nextIndex < 0) {
      onClose();
      return;
    }
    goToIndex(nextIndex);
  };

  const handleGenerateOneJson = async () => {
    if (!currentCandidate) {
      return;
    }

    setJsonFileLoading(true);
    setError(null);
    setInfo(null);
    try {
      if (!currentCategory) {
        throw new Error(`Category not found: ${currentCandidate.categoryName}`);
      }
      const savedPath = await saveGenericProductRequestJson(
        currentCandidate.name,
        buildGenericProductRequestJson(currentCandidate, currentCategory, productsState),
      );
      setInfo(`Saved ${savedPath}`);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : String(saveError));
    } finally {
      setJsonFileLoading(false);
    }
  };

  const applyResultJson = (
    result: GenericProductJsonResult,
    sourceLabel: string,
    baseProductArg?: IGenericProduct,
  ) => {
    const baseProduct = baseProductArg || formProduct || draftProduct;
    if (!baseProduct) {
      return;
    }

    const matchingProducts = (result.matchingProducts || []).map(match => {
      const sellerProduct = findSellerProduct(productsState, match.seller, match.productId);
      return {
        seller: String(match.seller).toLowerCase() as ESeller,
        id: String(sellerProduct?.id ?? match.productId),
      };
    });

    formFillRequestRef.current += 1;
    setAiLoading(false);
    setFormProduct(
      applyGenericProductAiEnrichment(
        {
          ...baseProduct,
          id: savedProductId || baseProduct.id,
          sizeFormat: result.sizeFormat || baseProduct.sizeFormat,
          matchingProducts: matchingProducts.length
            ? matchingProducts
            : baseProduct.matchingProducts,
        },
        result,
      ),
    );
    markCurrentProductChanged();
    setResultFileExists(true);
    setInfo(`Loaded ${sourceLabel}`);
    setNeedResultFilePick(false);
  };

  const handleGetOneFromJson = async () => {
    if (!currentCandidate || !draftProduct) {
      return;
    }

    setJsonFileLoading(true);
    setError(null);
    setInfo(null);
    try {
      const loaded = await loadGenericProductResultJson(currentCandidate.name);
      setResultFileExists(!!loaded);
      if (!loaded) {
        setNeedResultFilePick(true);
        setError(
          `Result file not found: public/resources/products/result/${currentCandidate.name.trim()}.json`,
        );
        resultFileInputRef.current?.click();
        return;
      }
      applyResultJson(
        loaded.result,
        `public/resources/products/result/${loaded.fileName}`,
      );
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : String(loadError));
    } finally {
      setJsonFileLoading(false);
    }
  };

  const handleResultFileSelected = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }

    setJsonFileLoading(true);
    setError(null);
    setInfo(null);
    try {
      const result = parseGenericProductResultJsonText(await file.text());
      applyResultJson(result, file.name);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : String(loadError));
    } finally {
      setJsonFileLoading(false);
    }
  };

  const enrichCurrentProduct = async (
    candidate: FlattenedGenericProductCandidate,
    baseProduct: IGenericProduct,
    existingRequestId?: number,
  ) => {
    const requestId = existingRequestId ?? formFillRequestRef.current + 1;
    if (existingRequestId == null) {
      formFillRequestRef.current = requestId;
    } else if (formFillRequestRef.current !== existingRequestId) {
      return;
    }
    setAiLoading(true);
    setError(null);
    try {
      const enrichment = await enrichGenericProductWithAi({
        name: candidate.name,
        categoryName: candidate.categoryName,
        description: candidate.description,
        sizeFormat: candidate.sizeFormat,
        matchingProducts: (candidate.matchingProducts || []).map(match => ({
          seller: match.seller,
          name: match.name,
        })),
      });
      if (formFillRequestRef.current !== requestId) {
        return;
      }
      setFormProduct(
        applyGenericProductAiEnrichment(
          { ...baseProduct, id: savedProductId || baseProduct.id },
          enrichment,
        ),
      );
      markCurrentProductChanged();
    } catch (enrichError) {
      if (formFillRequestRef.current !== requestId) {
        return;
      }
      setFormProduct(baseProduct);
      setError(enrichError instanceof Error ? enrichError.message : String(enrichError));
    } finally {
      if (formFillRequestRef.current === requestId) {
        setAiLoading(false);
      }
    }
  };

  useEffect(() => {
    if (!open) {
      return;
    }

    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError(null);
      setSavedCurrent(false);
      setSavedProductId(null);
      setConfirmOpen(false);
      try {
        const loaded = await loadGenericProductCandidates();
        if (cancelled) {
          return;
        }
        const storedKeys = readProcessedCandidateKeys();
        const resultFiles = await listGenericProductResultJsonFiles();
        if (cancelled) {
          return;
        }
        setCandidates(loaded);
        setProcessedKeys(storedKeys);
        const nextIndex = findResumeCandidateIndex(
          loaded,
          new Set(genericProducts.map(product => product.name.trim().toLowerCase())),
          storedKeys,
          resultFiles,
        );
        if (nextIndex < 0) {
          setError('All products from JSON are already processed.');
          setCurrentIndex(-1);
          setJumpValue('');
        } else {
          setCurrentIndex(nextIndex);
          setJumpValue(String(nextIndex + 1));
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError instanceof Error ? loadError.message : String(loadError));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [open]);

  useEffect(() => {
    if (!open || !currentCandidate || !draftProduct) {
      setFormProduct(undefined);
      return;
    }

    const existingProduct = genericProducts.find(
      product => product.name.trim().toLowerCase() === currentCandidate.name.trim().toLowerCase(),
    );
    if (existingProduct) {
      setFormProduct(existingProduct);
      setSavedProductId(existingProduct.id);
      setSavedCurrent(true);
      return;
    }

    let cancelled = false;
    const requestId = formFillRequestRef.current + 1;
    formFillRequestRef.current = requestId;
    setFormProduct(draftProduct);
    setAiLoading(false);

    const fillFromResultJsonOrAi = async () => {
      try {
        const loaded = await loadGenericProductResultJson(currentCandidate.name);
        if (cancelled || formFillRequestRef.current !== requestId) {
          return;
        }
        if (loaded) {
          applyResultJson(
            loaded.result,
            `public/resources/products/result/${loaded.fileName}`,
            draftProduct,
          );
          return;
        }
      } catch (loadError) {
        if (cancelled || formFillRequestRef.current !== requestId) {
          return;
        }
        setError(loadError instanceof Error ? loadError.message : String(loadError));
      }

      if (cancelled || formFillRequestRef.current !== requestId) {
        return;
      }
      void enrichCurrentProduct(currentCandidate, draftProduct, requestId);
    };

    void fillFromResultJsonOrAi();
    return () => {
      cancelled = true;
    };
  }, [open, currentCandidate?.key]);

  useEffect(() => {
    if (!open || savedCurrent || !currentCandidate || !draftProduct || !formProduct) {
      return;
    }

    const existingProduct = genericProducts.find(
      product => product.name.trim().toLowerCase() === currentCandidate.name.trim().toLowerCase(),
    );
    if (existingProduct) {
      return;
    }

    const draftMatches = draftProduct.matchingProducts || [];
    const formMatches = formProduct.matchingProducts || [];
    if (formMatches.length > 0 || draftMatches.length === 0) {
      return;
    }

    setFormProduct(prev =>
      prev
        ? {
            ...prev,
            matchingProducts: draftMatches,
            image: prev.image || draftProduct.image,
            thumbnail: prev.thumbnail || draftProduct.thumbnail,
            sizeFormat: prev.sizeFormat || draftProduct.sizeFormat,
          }
        : prev,
    );
  }, [
    open,
    savedCurrent,
    currentCandidate,
    draftProduct,
    formProduct,
    genericProducts,
  ]);

  useEffect(() => {
    if (!open || !currentCandidate) {
      setResultFileExists(null);
      return;
    }

    let cancelled = false;
    setResultFileExists(null);
    setNeedResultFilePick(false);
    setError(null);
    setInfo(null);
    void loadGenericProductResultJson(currentCandidate.name)
      .then(loaded => {
        if (!cancelled) {
          setResultFileExists(!!loaded);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setResultFileExists(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [open, currentCandidate?.name]);

  const saveCurrentProduct = (formData: ProductFormData) => {
    if (!currentCandidate) {
      return false;
    }
    if (!currentCategory) {
      setError(`Category not found: ${currentCandidate.categoryName}`);
      return false;
    }

    const payload = toGenericProductPayload(formData);
    const existingProductId =
      savedProductId ||
      genericProducts.find(product => product.id === formData.id)?.id ||
      genericProducts.find(
        product => product.name.trim().toLowerCase() === formData.name.trim().toLowerCase(),
      )?.id;

    if (existingProductId) {
      dispatch(
        updateGenericProductAction({
          productId: existingProductId,
          updates: payload,
        }),
      );
      setSavedProductId(existingProductId);
      setFormProduct(prev =>
        prev
          ? { ...prev, id: existingProductId, ...payload }
          : { id: existingProductId, ...payload },
      );
    } else {
      dispatch(
        addGenericProductAction({
          categoryId: currentCategory.id,
          product: {
            id: formData.id,
            ...payload,
          },
        }),
      );
      setSavedProductId(formData.id);
      setFormProduct(prev =>
        prev ? { ...prev, id: formData.id, ...payload } : { id: formData.id, ...payload },
      );
    }

    markProcessed(currentCandidate);
    setSavedCurrent(true);
    setError(null);
    return true;
  };

  const handleSave = (formData: ProductFormData) => {
    const saved = saveCurrentProduct(formData);
    if (saved && confirmOpen) {
      const nextKeys = new Set(processedKeys);
      if (currentCandidate) {
        nextKeys.add(currentCandidate.key);
      }
      if (pendingJumpIndex != null) {
        goToIndex(pendingJumpIndex);
        return;
      }
      goToNextCandidate(currentIndex + 1, nextKeys);
    }
  };

  const handleNext = () => {
    if (!savedCurrent) {
      setConfirmOpen(true);
      return;
    }
    goToNextCandidate(currentIndex + 1, processedKeys);
  };

  const handleConfirmSave = () => {
    const form = document.getElementById('generic-product-form') as HTMLFormElement | null;
    form?.requestSubmit();
  };

  const handleConfirmSkip = () => {
    if (pendingJumpIndex != null) {
      goToIndex(pendingJumpIndex);
      return;
    }
    if (currentCandidate) {
      markProcessed(currentCandidate);
      const nextKeys = new Set(processedKeys);
      nextKeys.add(currentCandidate.key);
      goToNextCandidate(currentIndex + 1, nextKeys);
      return;
    }
    goToNextCandidate(currentIndex + 1, processedKeys);
  };

  const title = currentCandidate
    ? `Generate product from JSON (${currentIndex + 1} / ${candidates.length})`
    : 'Generate product from JSON';

  return (
    <>
      <CommonDialog
        open={open}
        onClose={onClose}
        title={title}
        maxWidth='lg'
        fixedClose
        renderActions={
          <>
            <Button onClick={onClose} variant='outlined' color='inherit'>
              {t('common.Cancel', 'Cancel')}
            </Button>
            <Button
              onClick={() => {
                void handleGenerateOneJson();
              }}
              variant='outlined'
              disabled={!currentCandidate || jsonFileLoading}
            >
              Generate 1 JSON
            </Button>
            <Button
              onClick={() => {
                void handleGetOneFromJson();
              }}
              variant='outlined'
              disabled={!currentCandidate || jsonFileLoading || resultFileExists === null}
            >
              Get 1 from JSON
            </Button>
            <Button
              onClick={() => {
                if (currentCandidate && draftProduct) {
                  void enrichCurrentProduct(currentCandidate, {
                    ...(formProduct || draftProduct),
                    id: savedProductId || formProduct?.id || draftProduct.id,
                  });
                }
              }}
              variant='outlined'
              disabled={!currentCandidate || aiLoading}
            >
              {aiLoading ? 'Generating with AI...' : 'Generate with AI'}
            </Button>
            <Button
              type='submit'
              form='generic-product-form'
              variant='contained'
              disabled={!formProduct || savedCurrent || aiLoading}
            >
              {savedCurrent ? t('common.Saved', 'Saved') : t('common.Save', 'Save')}
            </Button>
            <Button onClick={handleNext} variant='outlined' disabled={!currentCandidate || aiLoading}>
              {t('common.Next', 'Next')}
            </Button>
          </>
        }
      >
        {candidates.length > 0 && (
          <Box sx={{ display: 'flex', gap: 1, mb: 1, alignItems: 'flex-start' }}>
            <TextField
              label='Product #'
              type='number'
              size='small'
              value={jumpValue}
              onChange={event => setJumpValue(event.target.value)}
              onKeyDown={event => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  handleJumpSubmit();
                }
              }}
              inputProps={{ min: 1, max: candidates.length }}
              sx={{ width: 110 }}
            />
            <Button
              variant='outlined'
              onClick={handleJumpSubmit}
              disabled={!candidates.length || loading}
              sx={{ mt: 0.25 }}
            >
              Go
            </Button>
            <Autocomplete
              size='small'
              sx={{ flex: 1 }}
              options={candidates}
              value={currentCandidate || null}
              onChange={(_, candidate) => {
                if (!candidate) {
                  return;
                }
                const index = candidates.findIndex(item => item.key === candidate.key);
                requestJumpToIndex(index);
              }}
              getOptionLabel={candidate => {
                const index = candidates.findIndex(item => item.key === candidate.key);
                return `${index + 1}. ${candidate.name}`;
              }}
              isOptionEqualToValue={(option, value) => option.key === value.key}
              renderInput={params => <TextField {...params} label='Select product from JSON' />}
            />
          </Box>
        )}
        {currentCandidate && (
          <Typography variant='h6' sx={{ mb: 1 }}>
            {currentCandidate.categoryName}
            {currentCategory?.nameEn ? ` (${currentCategory.nameEn})` : ''}
          </Typography>
        )}
        {loading && <Typography>Loading products from JSON...</Typography>}
        {aiLoading && (
          <Typography sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
            <CircularProgress size={16} />
            Filling name, descriptions, weight, nutrition, vitamins, minerals, other elements, Nutri-Score and allergens with AI...
          </Typography>
        )}
        {error && (
          <Typography color='error' sx={{ mb: 2 }}>
            {error}
          </Typography>
        )}
        {needResultFilePick && (
          <Button
            variant='outlined'
            sx={{ mb: 2 }}
            onClick={() => resultFileInputRef.current?.click()}
          >
            Select result JSON
          </Button>
        )}
        {info && (
          <Typography color='success.main' sx={{ mb: 2 }}>
            {info}
          </Typography>
        )}
        {currentCandidate && (
          <Typography variant='body2' color='text.secondary' sx={{ mb: 1 }}>
            {currentCandidate.name}
            {` · matching products: ${
              formProduct?.matchingProducts?.length ?? draftProduct?.matchingProducts?.length ?? 0
            }`}
          </Typography>
        )}
        {formProduct && (
          <GenericProductForm
            key={`${currentCandidate?.key}-${formProduct.nameEn || 'draft'}-${formProduct.calories ?? 'n'}`}
            product={formProduct}
            onSubmit={handleSave}
            onCancel={onClose}
            onFormChange={markCurrentProductChanged}
            hideButtons
            enableAiImage
          />
        )}
      </CommonDialog>

      <Dialog
        open={confirmOpen}
        onClose={() => {
          setConfirmOpen(false);
          setPendingJumpIndex(null);
          setJumpValue(currentIndex >= 0 ? String(currentIndex + 1) : '');
        }}
      >
        <DialogTitle>Save this product?</DialogTitle>
        <DialogContent>
          <Typography>
            {pendingJumpIndex != null
              ? 'This product is not saved. Save it before opening another product?'
              : 'This product is not saved. Save it before going to the next product?'}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setConfirmOpen(false);
              setPendingJumpIndex(null);
              setJumpValue(currentIndex >= 0 ? String(currentIndex + 1) : '');
            }}
            color='inherit'
          >
            {t('common.Cancel', 'Cancel')}
          </Button>
          <Button onClick={handleConfirmSkip}>Do not save</Button>
          <Button onClick={handleConfirmSave} variant='contained'>
            Save
          </Button>
        </DialogActions>
      </Dialog>
      <input
        ref={resultFileInputRef}
        type='file'
        accept='.json,application/json'
        hidden
        onChange={event => {
          void handleResultFileSelected(event);
        }}
      />
    </>
  );
};
