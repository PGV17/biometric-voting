import React, { useState, useEffect } from "react";
import {
  createElection,
  getAllElections,
  updateElection,
  deleteElection,
  updateElectionStatus,
  getElectionResults,
  addCandidate,
  updateCandidate,
  deleteCandidate,
} from "../../utils/api";
import styles from "./AdminDashboard.module.css";
import {
  FaVoteYea,
  FaUserPlus,
  FaExclamationCircle,
  FaEdit,
  FaTrash,
  FaChartBar,
} from "react-icons/fa";
import Modal from "../common/Modal";

const emptyElectionForm = {
  title: "",
  description: "",
  startDate: "",
  endDate: "",
  isPublic: true,
  allowedVoterGroups: [],
};

const emptyCandidateForm = {
  name: "",
  description: "",
  party: "",
};

// Convert an ISO date string to the value format expected by <input type="datetime-local" />
const toLocalInput = (dateStr) => {
  const d = new Date(dateStr);
  if (!dateStr || isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
};

const getErrorMessage = (err, fallback) =>
  (err && err.response && err.response.data && err.response.data.message) ||
  fallback;

const ElectionManagement = () => {
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [selectedElection, setSelectedElection] = useState(null);
  const [editingCandidate, setEditingCandidate] = useState(null);
  const [results, setResults] = useState(null);

  const [showElectionForm, setShowElectionForm] = useState(false);
  const [editingElectionId, setEditingElectionId] = useState(null);
  const [showCandidateForm, setShowCandidateForm] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const [formData, setFormData] = useState(emptyElectionForm);
  const [candidateData, setCandidateData] = useState(emptyCandidateForm);

  useEffect(() => {
    fetchElections(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchElections = async (showSkeleton = false) => {
    if (showSkeleton) setLoading(true);
    try {
      const response = await getAllElections();
      setElections(response.data || []);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to fetch elections"));
      console.error("Error fetching elections:", err);
    } finally {
      if (showSkeleton) setLoading(false);
    }
  };

  const clearMessages = () => {
    setError("");
    setNotice("");
  };

  const openCreateElection = () => {
    clearMessages();
    setEditingElectionId(null);
    setFormData(emptyElectionForm);
    setShowElectionForm(true);
  };

  const openEditElection = (election) => {
    clearMessages();
    setEditingElectionId(election._id);
    setFormData({
      title: election.title || "",
      description: election.description || "",
      startDate: toLocalInput(election.startDate),
      endDate: toLocalInput(election.endDate),
      isPublic: election.isPublic !== false,
      allowedVoterGroups: election.allowedVoterGroups || [],
    });
    setShowElectionForm(true);
  };

  const closeElectionForm = () => {
    setShowElectionForm(false);
    setEditingElectionId(null);
    setFormData(emptyElectionForm);
  };

  const handleElectionSubmit = async (e) => {
    e.preventDefault();
    clearMessages();
    setSubmitting(true);
    try {
      if (editingElectionId) {
        await updateElection(editingElectionId, formData);
        setNotice("Election updated successfully.");
      } else {
        await createElection(formData);
        setNotice("Election created successfully.");
      }
      closeElectionForm();
      await fetchElections();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to save election"));
      console.error("Error saving election:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const openAddCandidate = (election) => {
    clearMessages();
    setSelectedElection(election);
    setEditingCandidate(null);
    setCandidateData(emptyCandidateForm);
    setShowCandidateForm(true);
  };

  const openEditCandidate = (election, candidate) => {
    clearMessages();
    setSelectedElection(election);
    setEditingCandidate(candidate);
    setCandidateData({
      name: candidate.name || "",
      description: candidate.description || "",
      party: candidate.party || "",
    });
    setShowCandidateForm(true);
  };

  const closeCandidateForm = () => {
    setShowCandidateForm(false);
    setSelectedElection(null);
    setEditingCandidate(null);
    setCandidateData(emptyCandidateForm);
  };

  const handleCandidateSubmit = async (e) => {
    e.preventDefault();
    clearMessages();
    setSubmitting(true);
    try {
      if (editingCandidate) {
        await updateCandidate(editingCandidate._id, candidateData);
        setNotice("Candidate updated successfully.");
      } else {
        await addCandidate(selectedElection._id, candidateData);
        setNotice("Candidate added successfully.");
      }
      closeCandidateForm();
      await fetchElections();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to save candidate"));
      console.error("Error saving candidate:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCandidate = async (candidate) => {
    if (
      !window.confirm(
        `Delete candidate "${candidate.name}"? This cannot be undone.`
      )
    ) {
      return;
    }
    clearMessages();
    try {
      await deleteCandidate(candidate._id);
      setNotice("Candidate deleted successfully.");
      await fetchElections();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to delete candidate"));
      console.error("Error deleting candidate:", err);
    }
  };

  const handleDeleteElection = async (election) => {
    if (
      !window.confirm(
        `Delete election "${election.title}"? Its candidates and votes will also be removed. This cannot be undone.`
      )
    ) {
      return;
    }
    clearMessages();
    try {
      await deleteElection(election._id);
      setNotice("Election deleted successfully.");
      await fetchElections();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to delete election"));
      console.error("Error deleting election:", err);
    }
  };

  const handleStatusChange = async (electionId, newStatus) => {
    clearMessages();
    try {
      await updateElectionStatus(electionId, newStatus);
      setNotice(`Election status changed to "${newStatus}".`);
      await fetchElections();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to update election status"));
      console.error("Error updating election status:", err);
    }
  };

  const handleViewResults = async (election) => {
    clearMessages();
    try {
      const response = await getElectionResults(election._id);
      setResults(response.data);
      setShowResults(true);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load election results"));
      console.error("Error loading results:", err);
    }
  };

  const LoadingSkeleton = () => (
    <div className={styles.section}>
      <div className={`${styles.skeletonHeader} ${styles.loadingSkeleton}`} />

      <div className={styles.actionsContainer}>
        <div className={`${styles.skeletonButton} ${styles.loadingSkeleton}`} />
      </div>

      <div className={styles.electionsList}>
        {[1, 2, 3].map((index) => (
          <div
            key={index}
            className={`${styles.electionCard} ${styles.loadingSkeleton}`}
          >
            <div
              className={`${styles.skeletonText} ${styles.loadingSkeleton}`}
            />
            <div
              className={`${styles.skeletonText} ${styles.loadingSkeleton}`}
            />
            <div className={styles.electionDetails}>
              <div
                className={`${styles.skeletonText} ${styles.loadingSkeleton}`}
              />
              <div
                className={`${styles.skeletonText} ${styles.loadingSkeleton}`}
              />
              <div
                className={`${styles.skeletonText} ${styles.loadingSkeleton}`}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  if (loading) {
    return <LoadingSkeleton />;
  }

  return (
    <div className={styles.section}>
      <h3>Election Management</h3>

      {error && (
        <p className={`${styles.message} ${styles.errorMessage}`}>{error}</p>
      )}
      {notice && (
        <p className={`${styles.message} ${styles.successMessage}`}>{notice}</p>
      )}

      <button className={styles.actionButton} onClick={openCreateElection}>
        Create New Election
      </button>

      {/* Create / Edit Election Modal */}
      {showElectionForm && (
        <Modal
          isOpen={showElectionForm}
          onClose={closeElectionForm}
          title={editingElectionId ? "Edit Election" : "Create New Election"}
        >
          {error && (
            <div className={styles.alert}>
              <FaExclamationCircle className={styles.alertIcon} />
              {error}
            </div>
          )}
          <form onSubmit={handleElectionSubmit} className={styles.form}>
            <div className={styles.formGroup}>
              <label className={styles.formLabel} htmlFor="title">
                Title
              </label>
              <input
                id="title"
                type="text"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                required
                placeholder="e.g. 2024 Presidential Election"
                className={styles.formInput}
              />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.formLabel} htmlFor="description">
                Description
              </label>
              <textarea
                id="description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                required
                placeholder="Provide a brief overview of the election, its purpose, and any important details voters should know"
                className={styles.formInput}
                rows="4"
              />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.formLabel} htmlFor="startDate">
                Start Date
              </label>
              <input
                id="startDate"
                type="datetime-local"
                value={formData.startDate}
                onChange={(e) =>
                  setFormData({ ...formData, startDate: e.target.value })
                }
                required
                className={styles.formInput}
              />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.formLabel} htmlFor="endDate">
                End Date
              </label>
              <input
                id="endDate"
                type="datetime-local"
                value={formData.endDate}
                onChange={(e) =>
                  setFormData({ ...formData, endDate: e.target.value })
                }
                required
                className={styles.formInput}
              />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  checked={formData.isPublic}
                  onChange={(e) =>
                    setFormData({ ...formData, isPublic: e.target.checked })
                  }
                  className={styles.checkbox}
                />
                Public Election
              </label>
            </div>
            <div className={styles.formActions}>
              <button
                type="submit"
                className={`${styles.button} ${
                  submitting ? styles.loading : ""
                }`}
                disabled={submitting}
              >
                {submitting ? (
                  <span className={styles.loadingSpinner}></span>
                ) : editingElectionId ? (
                  "Save Changes"
                ) : (
                  "Create Election"
                )}
              </button>
              <button
                type="button"
                className={styles.secondaryActionButton}
                onClick={closeElectionForm}
                disabled={submitting}
              >
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}

      {elections.length === 0 && (
        <div className={styles.emptyStateContainer}>
          <FaVoteYea className={styles.emptyStateIcon} />
          <p className={styles.emptyStateText}>No Elections Found</p>
          <p className={styles.emptyStateSubtext}>
            Create your first election to get started
          </p>
        </div>
      )}

      <div className={styles.electionsList}>
        {elections.map((election) => (
          <div key={election._id} className={styles.electionCard}>
            <div className={styles.electionMain}>
              <h3>{election.title}</h3>
              <p>{election.description}</p>
              <div className={styles.electionDetails}>
                <p>
                  <strong>Status:</strong>
                  <span className={styles.statusBadge}>{election.status}</span>
                </p>
                <p>
                  <strong>Start:</strong>
                  <span>
                    {election.startDate
                      ? new Date(election.startDate).toLocaleString()
                      : "—"}
                  </span>
                </p>
                <p>
                  <strong>End:</strong>
                  <span>
                    {election.endDate
                      ? new Date(election.endDate).toLocaleString()
                      : "—"}
                  </span>
                </p>
                <p>
                  <strong>Total Votes:</strong>
                  <span>{election.totalVotes}</span>
                </p>
              </div>

              <div className={styles.electionActions}>
                <select
                  value={election.status}
                  onChange={(e) =>
                    handleStatusChange(election._id, e.target.value)
                  }
                  className={styles.statusSelect}
                  aria-label="Election status"
                >
                  <option value="draft">Draft</option>
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>

                <button
                  className={styles.actionButton}
                  onClick={() => openAddCandidate(election)}
                >
                  <FaUserPlus /> Add Candidate
                </button>
                <button
                  className={styles.secondaryActionButton}
                  onClick={() => handleViewResults(election)}
                >
                  <FaChartBar /> View Results
                </button>
                <button
                  className={styles.secondaryActionButton}
                  onClick={() => openEditElection(election)}
                >
                  <FaEdit /> Edit
                </button>
                <button
                  className={styles.dangerButton}
                  onClick={() => handleDeleteElection(election)}
                >
                  <FaTrash /> Delete
                </button>
              </div>
            </div>

            <div className={styles.electionSidebar}>
              <div className={styles.candidatesList}>
                <h4>
                  <FaUserPlus />
                  Candidates
                </h4>
                {election.candidates && election.candidates.length > 0 ? (
                  election.candidates.map((candidate) => (
                    <div key={candidate._id} className={styles.candidateCard}>
                      <div className={styles.candidateInfo}>
                        <h5>{candidate.name}</h5>
                        <p>{candidate.party || "Independent"}</p>
                      </div>
                      <div className={styles.candidateVotes}>
                        {candidate.voteCount}
                      </div>
                      <div className={styles.candidateActions}>
                        <button
                          className={styles.candidateActionBtn}
                          title="Edit candidate"
                          aria-label={`Edit candidate ${candidate.name}`}
                          onClick={() => openEditCandidate(election, candidate)}
                        >
                          <FaEdit />
                        </button>
                        <button
                          className={`${styles.candidateActionBtn} ${styles.candidateActionBtnDanger}`}
                          title="Delete candidate"
                          aria-label={`Delete candidate ${candidate.name}`}
                          onClick={() => handleDeleteCandidate(candidate)}
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className={styles.emptyStateContainer}>
                    <FaUserPlus className={styles.emptyStateIcon} />
                    <p className={styles.emptyStateText}>No Candidates Added</p>
                    <p className={styles.emptyStateSubtext}>
                      Add candidates to this election
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Candidate Modal */}
      {showCandidateForm && selectedElection && (
        <Modal
          isOpen={showCandidateForm}
          onClose={closeCandidateForm}
          title={
            editingCandidate
              ? `Edit Candidate in ${selectedElection.title}`
              : `Add Candidate to ${selectedElection.title}`
          }
        >
          {error && (
            <div className={styles.alert}>
              <FaExclamationCircle className={styles.alertIcon} />
              {error}
            </div>
          )}
          <form onSubmit={handleCandidateSubmit} className={styles.form}>
            <div className={styles.formGroup}>
              <label className={styles.formLabel} htmlFor="candidateName">
                Name
              </label>
              <input
                id="candidateName"
                type="text"
                value={candidateData.name}
                onChange={(e) =>
                  setCandidateData({ ...candidateData, name: e.target.value })
                }
                required
                placeholder="Enter candidate's full name"
                className={styles.formInput}
              />
            </div>
            <div className={styles.formGroup}>
              <label
                className={styles.formLabel}
                htmlFor="candidateDescription"
              >
                Description
              </label>
              <textarea
                id="candidateDescription"
                value={candidateData.description}
                onChange={(e) =>
                  setCandidateData({
                    ...candidateData,
                    description: e.target.value,
                  })
                }
                required
                placeholder="Provide a brief description of the candidate's background and qualifications"
                className={styles.formInput}
                rows="4"
              />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.formLabel} htmlFor="candidateParty">
                Party
              </label>
              <input
                id="candidateParty"
                type="text"
                value={candidateData.party}
                onChange={(e) =>
                  setCandidateData({ ...candidateData, party: e.target.value })
                }
                placeholder="Enter candidate's political party or affiliation"
                className={styles.formInput}
              />
            </div>
            <div className={styles.formActions}>
              <button
                type="submit"
                className={`${styles.button} ${
                  submitting ? styles.loading : ""
                }`}
                disabled={submitting}
              >
                {submitting ? (
                  <span className={styles.loadingSpinner}></span>
                ) : editingCandidate ? (
                  "Save Changes"
                ) : (
                  "Add Candidate"
                )}
              </button>
              <button
                type="button"
                className={styles.secondaryActionButton}
                onClick={closeCandidateForm}
                disabled={submitting}
              >
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Results Modal */}
      {showResults && results && (
        <Modal
          isOpen={showResults}
          onClose={() => {
            setShowResults(false);
            setResults(null);
          }}
          title={`Results — ${results.title}`}
        >
          <p className={styles.resultsSummary}>
            Total votes cast: <strong>{results.totalVotes}</strong>
          </p>
          {results.candidates && results.candidates.length > 0 ? (
            <div className={styles.resultsList}>
              {results.candidates.map((c, idx) => (
                <div key={idx} className={styles.resultRow}>
                  <div className={styles.resultHeader}>
                    <span className={styles.resultName}>
                      {c.name}
                      {c.party ? ` (${c.party})` : ""}
                    </span>
                    <span className={styles.resultCount}>
                      {c.votes} vote{c.votes === 1 ? "" : "s"} · {c.percentage}%
                    </span>
                  </div>
                  <div className={styles.resultBarTrack}>
                    <div
                      className={styles.resultBarFill}
                      style={{ width: `${Math.min(Number(c.percentage), 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className={styles.message}>No candidates to display.</p>
          )}
        </Modal>
      )}
    </div>
  );
};

export default ElectionManagement;
