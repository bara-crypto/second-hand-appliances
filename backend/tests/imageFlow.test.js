jest.mock('../models/SparePart', () => ({ findById: jest.fn(), create: jest.fn() }));
jest.mock('../models/Review', () => ({ deleteMany: jest.fn() }));
jest.mock('../utils/imgbb', () => ({ uploadImageToImgbb: jest.fn(), deleteImgbbImage: jest.fn() }));

const SparePart = require('../models/SparePart');
const Review = require('../models/Review');
const { uploadImageToImgbb, deleteImgbbImage } = require('../utils/imgbb');
const {
  createSparePart,
  updateSparePart,
  removeSparePartImage,
  deleteSparePart,
} = require('../controllers/sparePartController');

const makeFile = () => ({
  buffer: Buffer.from('image-bytes'),
  originalname: 'part.jpg',
  mimetype: 'image/jpeg',
});

const makeRes = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn().mockReturnThis(),
});

const makeReq = (overrides = {}) => ({
  protocol: 'http',
  get: jest.fn().mockReturnValue('localhost:5000'),
  ...overrides,
});

const makeUploadResult = () => ({
  filename: 'abc123',
  imageId: 'abc123',
  url: 'https://i.ibb.co/abc123/part.jpg',
  displayUrl: 'https://i.ibb.co/abc123/part.jpg',
  deleteUrl: 'https://api.imgbb.com/1/delete?key=k&id=abc123',
  thumbUrl: '',
  alt: 'Wash Motor',
});

const validBody = {
  name: 'Wash Motor',
  description: 'Working wash motor for top load machines',
  applianceCategory: 'washing-machine',
  compatibleBrand: 'LG',
  compatibleModel: 'T70',
  condition: 'Used - Good',
  availabilityCount: '3',
};

beforeEach(() => {
  jest.clearAllMocks();
  uploadImageToImgbb.mockResolvedValue(makeUploadResult());
  deleteImgbbImage.mockResolvedValue();
  Review.deleteMany.mockResolvedValue();
});

describe('ImgBB image flow', () => {
  test('createSparePart uploads to ImgBB and stores returned URL + text in MongoDB', async () => {
    const res = makeRes();
    SparePart.create.mockImplementation(async (doc) => ({ ...doc, toObject: () => doc }));

    await createSparePart(makeReq({ body: validBody, files: [makeFile()] }), res);

    expect(uploadImageToImgbb).toHaveBeenCalledTimes(1);
    expect(SparePart.create).toHaveBeenCalledTimes(1);
    const saved = SparePart.create.mock.calls[0][0];
    expect(saved.images[0]).toMatchObject({
      url: 'https://i.ibb.co/abc123/part.jpg',
      alt: 'Wash Motor',
      provider: 'imgbb',
    });
    expect(saved.images[0].url).not.toContain('/uploads/');
    expect(res.status).toHaveBeenCalledWith(201);
  });

  test('updateSparePart uploads new files to ImgBB and appends them to existing images', async () => {
    const existing = {
      name: 'Wash Motor',
      images: [{ filename: 'old', url: 'https://i.ibb.co/old/old.jpg', alt: 'Wash Motor' }],
      save: jest.fn(),
      toObject() {
        return { ...this };
      },
    };
    SparePart.findById.mockResolvedValue(existing);
    const res = makeRes();

    await updateSparePart(makeReq({ body: validBody, params: { id: '507f1f77bcf86cd799439011' }, files: [makeFile()] }), res);

    expect(uploadImageToImgbb).toHaveBeenCalledTimes(1);
    expect(existing.images).toHaveLength(2);
    expect(existing.images[1].url).toBe('https://i.ibb.co/abc123/part.jpg');
    expect(existing.save).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalled();
  });

  test('removeSparePartImage pulls image and deletes it from ImgBB', async () => {
    const image = {
      deleteUrl: 'https://api.imgbb.com/1/delete?key=k&id=abc123',
    };
    const part = {
      images: {
        id: jest.fn().mockReturnValue(image),
        pull: jest.fn(),
      },
      save: jest.fn(),
      toObject: () => ({}),
    };
    SparePart.findById.mockResolvedValue(part);
    const res = makeRes();

    await removeSparePartImage(makeReq({ params: { id: 'p1', imageId: 'i1' } }), res);

    expect(part.images.pull).toHaveBeenCalledWith('i1');
    expect(deleteImgbbImage).toHaveBeenCalledWith(image.deleteUrl);
    expect(res.json).toHaveBeenCalled();
  });

  test('deleteSparePart deletes reviews, part, and ImgBB images', async () => {
    const part = {
      _id: 'p1',
      images: [{ deleteUrl: 'https://api.imgbb.com/1/delete?key=k&id=abc123' }],
      deleteOne: jest.fn(),
    };
    SparePart.findById.mockResolvedValue(part);
    const res = makeRes();

    await deleteSparePart({ params: { id: 'p1' } }, res);

    expect(Review.deleteMany).toHaveBeenCalledWith({ sparePartId: 'p1' });
    expect(part.deleteOne).toHaveBeenCalled();
    expect(deleteImgbbImage).toHaveBeenCalledWith(part.images[0].deleteUrl);
    expect(res.json).toHaveBeenCalled();
  });
});
